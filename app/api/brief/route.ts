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
  });

  return result.toTextStreamResponse();
}
