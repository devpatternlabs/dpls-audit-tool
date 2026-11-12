import { NextResponse } from "next/server";
import { getAuditFromStore } from "@/lib/storage";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const snapshotToken = searchParams.get("s");
  const audit = await getAuditFromStore(id, snapshotToken);

  if (!audit) {
    return NextResponse.json({ error: "Audit report not found or expired." }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: audit });
}
