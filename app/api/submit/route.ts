import { NextRequest, NextResponse } from "next/server";
import { appendLocalBackup } from "@/lib/storage";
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

  // 1) Best-effort local backup (dev only; ephemeral on serverless).
  await appendLocalBackup(payload);

  // 2) Forward to Google Sheets webhook (the real source of truth).
  const webhook = process.env.SHEETS_WEBHOOK_URL;
  if (!webhook) {
    return NextResponse.json(
      { ok: false, error: "SHEETS_WEBHOOK_URL not configured" },
      { status: 500 },
    );
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: process.env.SHEETS_SHARED_SECRET || undefined,
        data: flatten(payload),
      }),
      // Apps Script issues a redirect to a googleusercontent.com URL; follow it.
      redirect: "follow",
    });

    const text = await res.text();
    let parsed: { ok?: boolean } | null = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      /* Apps Script returns HTML when doPost is missing / not redeployed */
    }

    // Real success requires HTTP 200 AND the script's own { ok: true }.
    const succeeded = res.ok && parsed?.ok === true;
    if (!succeeded) {
      return NextResponse.json(
        {
          ok: false,
          error: "sheets_error",
          status: res.status,
          detail: parsed ?? text.slice(0, 400),
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, submissionId: payload.submissionId });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "sheets_request_failed", detail: String(err) },
      { status: 502 },
    );
  }
}
