import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import type { ComparativeAuditResult, LeadRecord, LeadStatus } from "@/types/audit";

const memoryAudits = new Map<string, ComparativeAuditResult>();
const memoryLeads = new Map<string, LeadRecord>();

const AUDIT_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const LEADS_HASH_KEY = "dpls:leads:v1";
const LEADS_ORDER_KEY = "dpls:leads:order:v1";

function hasUpstash(): boolean {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

async function upstashPipeline(commands: Array<Array<string | number>>): Promise<any[] | null> {
  if (!hasUpstash()) return null;
  const baseUrl = process.env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;

  try {
    const res = await fetch(`${baseUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("[Upstash] Pipeline failed:", res.status, await res.text());
      return null;
    }

    const data = await res.json();
    return Array.isArray(data) ? data : null;
  } catch (err) {
    console.error("[Upstash] Request error:", err);
    return null;
  }
}

async function resolveDataDir(): Promise<string | null> {
  const candidates = [
    path.join(process.cwd(), ".dpls-data"),
    path.join(os.tmpdir(), "dpls-audit-tool-data"),
  ];

  for (const dir of candidates) {
    try {
      await fs.mkdir(dir, { recursive: true });
      return dir;
    } catch {
      // Try next writable directory
    }
  }
  return null;
}

async function writeJsonFile(fileName: string, payload: unknown): Promise<void> {
  const dir = await resolveDataDir();
  if (!dir) return;
  try {
    const filePath = path.join(dir, fileName);
    await fs.writeFile(filePath, JSON.stringify(payload), "utf8");
  } catch {
    // Ignore read-only filesystem errors in serverless runtimes
  }
}

async function readJsonFile<T>(fileName: string): Promise<T | null> {
  const candidates = [
    path.join(process.cwd(), ".dpls-data", fileName),
    path.join(os.tmpdir(), "dpls-audit-tool-data", fileName),
  ];

  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, "utf8");
      return JSON.parse(raw) as T;
    } catch {
      // Try next location
    }
  }
  return null;
}

export function encodeSnapshotToken(data: ComparativeAuditResult): string {
  try {
    const compactPayload = {
      ...data,
      shareToken: undefined,
      roadmap14Day: undefined,
    };
    const json = JSON.stringify(compactPayload);
    const compressed = zlib.deflateRawSync(Buffer.from(json, "utf8"), { level: 9 });
    return compressed.toString("base64url");
  } catch {
    return "";
  }
}

export function decodeSnapshotToken(token: string | null | undefined): ComparativeAuditResult | null {
  if (!token || typeof token !== "string") return null;
  try {
    const buf = Buffer.from(token, "base64url");
    const inflated = zlib.inflateRawSync(buf).toString("utf8");
    const parsed = JSON.parse(inflated) as ComparativeAuditResult;
    if (!parsed || typeof parsed.id !== "string" || typeof parsed.domain !== "string") {
      return null;
    }
    if (!parsed.roadmap14Day && Array.isArray(parsed.roadmapPlan1)) {
      parsed.roadmap14Day = parsed.roadmapPlan1;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function saveAuditToStore(id: string, data: ComparativeAuditResult): Promise<void> {
  const snapshotToken = data.shareToken || encodeSnapshotToken(data);
  const record: ComparativeAuditResult = { ...data, shareToken: snapshotToken };

  memoryAudits.set(id, record);

  if (hasUpstash()) {
    await upstashPipeline([
      ["SET", `dpls:audit:${id}`, JSON.stringify(record), "EX", AUDIT_TTL_SECONDS],
    ]);
  }

  await writeJsonFile(`audit-${id}.json`, record);
}

export async function getAuditFromStore(
  id: string,
  fallbackToken?: string | null
): Promise<ComparativeAuditResult | null> {
  const fromMemory = memoryAudits.get(id);
  if (fromMemory) return fromMemory;

  if (hasUpstash()) {
    const res = await upstashPipeline([["GET", `dpls:audit:${id}`]]);
    const raw = res?.[0]?.result;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw) as ComparativeAuditResult;
        memoryAudits.set(id, parsed);
        return parsed;
      } catch {
        // Ignore parse error
      }
    }
  }

  const fromDisk = await readJsonFile<ComparativeAuditResult>(`audit-${id}.json`);
  if (fromDisk) {
    memoryAudits.set(id, fromDisk);
    return fromDisk;
  }

  if (fallbackToken) {
    const decoded = decodeSnapshotToken(fallbackToken);
    if (decoded) {
      const hydrated = { ...decoded, shareToken: fallbackToken };
      memoryAudits.set(id, hydrated);
      return hydrated;
    }
  }

  return null;
}

export async function saveLeadToStore(lead: LeadRecord): Promise<void> {
  memoryLeads.set(lead.id, lead);

  if (hasUpstash()) {
    const ts = Date.parse(lead.createdAt) || Date.now();
    await upstashPipeline([
      ["HSET", LEADS_HASH_KEY, lead.id, JSON.stringify(lead)],
      ["ZADD", LEADS_ORDER_KEY, ts, lead.id],
    ]);
  }

  // Persist aggregate list to disk for local/Node runtimes
  const existing = (await readJsonFile<LeadRecord[]>("leads.json")) || [];
  const filtered = existing.filter((item) => item.id !== lead.id);
  filtered.unshift(lead);
  await writeJsonFile("leads.json", filtered.slice(0, 500));
}

export async function getLeadsFromStore(): Promise<LeadRecord[]> {
  if (hasUpstash()) {
    const orderRes = await upstashPipeline([["ZREVRANGE", LEADS_ORDER_KEY, 0, 199]]);
    const ids: unknown = orderRes?.[0]?.result;
    if (Array.isArray(ids) && ids.length > 0) {
      const hmRes = await upstashPipeline([["HMGET", LEADS_HASH_KEY, ...(ids as string[])]]);
      const rows: unknown = hmRes?.[0]?.result;
      if (Array.isArray(rows)) {
        const parsed: LeadRecord[] = [];
        for (const raw of rows) {
          if (typeof raw === "string") {
            try {
              const item = JSON.parse(raw) as LeadRecord;
              memoryLeads.set(item.id, item);
              parsed.push(item);
            } catch {
              // Skip malformed row
            }
          }
        }
        return parsed;
      }
    }
  }

  const fromDisk = await readJsonFile<LeadRecord[]>("leads.json");
  if (Array.isArray(fromDisk) && fromDisk.length > 0) {
    for (const lead of fromDisk) {
      if (!memoryLeads.has(lead.id)) {
        memoryLeads.set(lead.id, lead);
      }
    }
  }

  return Array.from(memoryLeads.values()).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<LeadRecord | null> {
  const leads = await getLeadsFromStore();
  const target = leads.find((item) => item.id === id) || memoryLeads.get(id);
  if (!target) return null;

  const updated: LeadRecord = {
    ...target,
    status,
    updatedAt: new Date().toISOString(),
  };

  await saveLeadToStore(updated);
  return updated;
}

export function getStorageMode(): "upstash-redis" | "local-disk-memory" {
  return hasUpstash() ? "upstash-redis" : "local-disk-memory";
}
