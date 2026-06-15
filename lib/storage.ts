import { promises as fs } from "fs";
import path from "path";
import { SubmissionPayload } from "./types";

/**
 * Local JSON backup of submissions.
 *
 * NOTE: On Vercel's serverless runtime the filesystem is ephemeral and NOT
 * persistent - this backup only reliably works in local development. Google
 * Sheets (via the webhook) is the real source of truth in production.
 */
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "responses.json");

export async function appendLocalBackup(payload: SubmissionPayload): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    let existing: SubmissionPayload[] = [];
    try {
      const raw = await fs.readFile(DATA_FILE, "utf8");
      existing = JSON.parse(raw);
    } catch {
      existing = [];
    }
    existing.push(payload);
    await fs.writeFile(DATA_FILE, JSON.stringify(existing, null, 2), "utf8");
  } catch (err) {
    // Backup is best-effort; never block submission on it.
    console.warn("Local backup failed (expected on serverless):", err);
  }
}
