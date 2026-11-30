import { NextResponse } from "next/server";
import { getReviewQueue, ingestionRequestSchema, isIngestionAuthorized, processIngestionRequest } from "@/lib/review-ingestion";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isIngestionAuthorized(request.headers.get("x-ingestion-token"))) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  try {
    return NextResponse.json({ sources: await getReviewQueue() }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load the review queue." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isIngestionAuthorized(request.headers.get("x-ingestion-token"))) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = ingestionRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid ingestion request." }, { status: 400 });

  try {
    const result = await processIngestionRequest(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ingestion failed.";
    const status = /not configured|not found in the catalogue|source was not found|must use HTTPS|configured in RSS_ALLOWED_HOSTS/i.test(message) ? 400 : /not awaiting|not found for approval/i.test(message) ? 409 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
