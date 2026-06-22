import { NextRequest, NextResponse } from "next/server";
import { appendLocalBackup } from "@/lib/storage";
import { insertSubmission, isDbConfigured } from "@/lib/db";
import { SubmissionPayload } from "@/lib/types";

export const runtime = "nodejs";

/** Flatten an answers object into sheet-friendly scalar columns. */
function flatten(payload: SubmissionPayload): Record<string, string> {
  const flat: Record<string, string> = {
    timestamp: payload.timestamp,
    submissionId: payload.submissionId,
    part: payload.part,
    respondentName: payload.respondentName ?? "",
    respondentRole: payload.respondentRole ?? "",
    company: payload.company ?? "",
  };

  for (const [key, value] of Object.entries(payload.answers ?? {})) {
    if (Array.isArray(value)) {
      flat[key] = value.join("; ");
    } else if (value !== null && typeof value === "object") {
      flat[key] = JSON.stringify(value);
    } else {
      flat[key] = String(value ?? "");
    }
  }
  return flat;
}

export async function POST(req: NextRequest) {
  let payload: SubmissionPayload;
  try {
    payload = (await req.json()) as SubmissionPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!payload?.part || !payload?.answers) {
    return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
  }

  payload.timestamp = payload.timestamp || new Date().toISOString();
  payload.submissionId =
    payload.submissionId ||
    `${payload.part}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  // Best-effort local backup (dev only; ephemeral on serverless).
  await appendLocalBackup(payload);

  // Primary source of truth: Neon Postgres (readable via the /responses page).
  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, error: "DATABASE_URL not configured" },
      { status: 500 },
    );
  }

  try {
    await insertSubmission(payload);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "db_write_failed", detail: String(err) },
      { status: 502 },
    );
  }

  // Optional: also forward to the Google Sheets webhook if still configured.
  // This is best-effort and never fails the request.
  const webhook = process.env.SHEETS_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: process.env.SHEETS_SHARED_SECRET || undefined,
          data: flatten(payload),
        }),
        redirect: "follow",
      });
    } catch {
      /* Sheets mirror is optional; ignore failures. */
    }
  }

  return NextResponse.json({ ok: true, submissionId: payload.submissionId });
}
