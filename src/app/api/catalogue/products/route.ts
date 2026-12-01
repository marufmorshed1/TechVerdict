import { NextRequest, NextResponse } from "next/server";
import { getProductsBySlugs, savedProductSlugsSchema } from "@/lib/catalogue";

export async function GET(request: NextRequest) {
  const rawSlugs = request.nextUrl.searchParams.get("slugs")?.split(",") ?? [];
  const parsed = savedProductSlugsSchema.safeParse(rawSlugs);
  if (!parsed.success) return NextResponse.json({ error: "Provide up to fifty valid product slugs." }, { status: 400 });
  return NextResponse.json({ products: await getProductsBySlugs(parsed.data) });
}
