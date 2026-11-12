import { NextResponse } from "next/server";
import { getLeadsFromStore, getStorageMode, updateLeadStatus } from "@/lib/storage";
import type { LeadStatus } from "@/types/audit";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: LeadStatus[] = ["New", "Pitched", "Booked", "Closed"];

function authorizeAdmin(request: Request): { ok: boolean; status: number; error?: string; needsConfig?: boolean } {
  const configuredKey = process.env.ADMIN_ACCESS_KEY;
  const providedKey = request.headers.get("x-admin-key") || "";

  if (!configuredKey) {
    if (process.env.NODE_ENV === "production") {
      return {
        ok: false,
        status: 403,
        needsConfig: true,
        error: "ADMIN_ACCESS_KEY environment variable is not set in production.",
      };
    }
    return { ok: true, status: 200 };
  }

  if (providedKey !== configuredKey) {
    return { ok: false, status: 401, error: "Invalid admin access key." };
  }

  return { ok: true, status: 200 };
}

export async function GET(request: Request) {
  const auth = authorizeAdmin(request);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, needsConfig: Boolean(auth.needsConfig) },
      { status: auth.status }
    );
  }

  const leads = await getLeadsFromStore();
  return NextResponse.json({
    success: true,
    storageMode: getStorageMode(),
    leads,
  });
}

export async function PATCH(request: Request) {
  const auth = authorizeAdmin(request);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, needsConfig: Boolean(auth.needsConfig) },
      { status: auth.status }
    );
  }

  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || typeof id !== "string" || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Valid lead id and status are required." }, { status: 400 });
    }

    const updated = await updateLeadStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Lead record not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, lead: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update lead status." }, { status: 500 });
  }
}
