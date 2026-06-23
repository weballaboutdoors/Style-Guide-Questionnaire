import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, deleteSubmission } from "@/lib/db";

export const runtime = "nodejs";

/** Permanently remove a submission from the database. */
export async function POST(req: NextRequest) {
  let body: { id?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!body?.id) {
    return NextResponse.json({ ok: false, error: "missing_id" }, { status: 400 });
  }

  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, error: "db_not_configured" }, { status: 500 });
  }

  try {
    await deleteSubmission(body.id);
  } catch (err) {
    return NextResponse.json({ ok: false, error: "db_delete_failed", detail: String(err) }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
