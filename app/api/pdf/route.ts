import { NextRequest } from "next/server";
import { renderToBuffer, DocumentProps } from "@react-pdf/renderer";
import React from "react";
import { BriefPDF } from "@/lib/BriefPDF";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { completion, respondentName, company } = (await req.json()) as {
    completion: string;
    respondentName?: string;
    company?: string;
  };

  if (!completion?.trim()) {
    return new Response(JSON.stringify({ error: "No brief content provided" }), { status: 400 });
  }

  const generatedAt = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const element = React.createElement(BriefPDF, {
    completion,
    respondentName,
    company,
    generatedAt,
  }) as React.ReactElement<DocumentProps>;

  const buffer = await renderToBuffer(element);

  const filename = `style-guide-brief-${Date.now()}.pdf`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(buffer.byteLength),
    },
  });
}
