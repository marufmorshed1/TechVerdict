import { NextRequest, NextResponse } from "next/server";
import { catalogueSearchSchema, searchCatalogue } from "@/lib/catalogue";

export async function GET(request: NextRequest) {
  const parsed = catalogueSearchSchema.safeParse({ q: request.nextUrl.searchParams.get("q") ?? "" });
  if (!parsed.success) return NextResponse.json({ error: "Enter a search of 100 characters or fewer." }, { status: 400 });
  return NextResponse.json({ products: await searchCatalogue(parsed.data) });
}
