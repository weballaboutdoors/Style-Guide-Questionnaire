import { NextRequest, NextResponse } from "next/server";
import { isDbConfigured, saveBriefArtifacts } from "@/lib/db";

export const runtime = "nodejs";

/**
 * Persist a generated AI brief and/or Cursor prompt onto an existing submission
 * so they render on the /responses page.
 */
export async function POST(req: NextRequest) {
  let body: { submissionId?: string; brief?: string; cursorPrompt?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!body?.submissionId) {
    return NextResponse.json({ ok: false, error: "missing_submissionId" }, { status: 400 });
  }

  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, error: "db_not_configured" }, { status: 500 });
  }

  try {
    await saveBriefArtifacts(body.submissionId, {
      brief: body.brief ?? undefined,
      cursorPrompt: body.cursorPrompt ?? undefined,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: "db_write_failed", detail: String(err) }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
