import { NextRequest } from "next/server";
import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { buildBriefPrompt } from "@/lib/briefPrompt";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { answers } = (await req.json()) as { answers: Record<string, string> };

  if (!answers || Object.keys(answers).length === 0) {
    return new Response(JSON.stringify({ error: "No answers provided" }), { status: 400 });
  }

  const { system, prompt } = buildBriefPrompt(answers);

  const result = streamText({
    model: anthropic("claude-sonnet-4-5"),
    system,
    prompt,
    temperature: 0.7,
    // Cap output tokens; the brief fits comfortably in ~8k and this avoids the
    // provider defaulting to the model's full 64k ceiling.
    maxOutputTokens: 8000,
    onError: ({ error }) => {
      console.error("[/api/brief] streamText error:", error);
    },
  });

  return result.toTextStreamResponse();
}
