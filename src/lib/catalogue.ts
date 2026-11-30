import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const catalogueSearchSchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  category: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
});

const demoProduct = {
  id: "demo-laptop-sample-record",
  name: "Demo Laptop (Sample Record)",
  slug: "demo-laptop-sample-record",
  modelNumber: null,
  description: "Demonstration catalog record only. No real product specifications or reviewer opinions are represented.",
  isDemonstration: true,
  isLocalFallback: true,
  brand: { name: "Sample Brand" },
  category: { name: "Laptops", slug: "laptops" },
  _count: { sources: 0, findings: 0 },
};

const demoProductDetail = {
  name: demoProduct.name,
  slug: demoProduct.slug,
  modelNumber: null,
  description: demoProduct.description,
  isDemonstration: true,
  isLocalFallback: true,
  brand: demoProduct.brand,
  category: demoProduct.category,
  images: [],
  specs: [],
  sources: [],
  findings: [],
};

function isLocalDatabaseUnavailable(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return /can't reach database server|connection refused|econnrefused|connect timeout|connection terminated unexpectedly/i.test(error.message);
}

function canUseDemoFallback(error: unknown): boolean {
  if (process.env.NODE_ENV === "production" || process.env.CATALOGUE_DEMO_FALLBACK === "false") return false;
  if (isLocalDatabaseUnavailable(error)) return true;
  if (typeof error === "object" && error !== null && "name" in error && error.name === "PrismaClientKnownRequestError") return true;
  return false;
}

export async function searchCatalogue(input: z.infer<typeof catalogueSearchSchema>) {
  const q = input.q.trim();
  try {
    const products = await prisma.product.findMany({
    where: {
      status: "PUBLISHED",
      ...(input.category ? { category: { slug: input.category } } : {}),
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { brand: { name: { contains: q, mode: "insensitive" } } }, { modelNumber: { contains: q, mode: "insensitive" } }] } : {}),
    },
    select: {
      id: true, name: true, slug: true, modelNumber: true, description: true,
      isDemonstration: true, brand: { select: { name: true } }, category: { select: { name: true, slug: true } },
      _count: { select: { sources: true, findings: { where: { isPublished: true, source: { analysisStatus: "PUBLISHED" } } } } },
    },
    orderBy: [{ isDemonstration: "asc" }, { name: "asc" }],
    take: 24,
    });
    return products.map((product) => ({ ...product, description: product.description ?? "", isLocalFallback: false }));
  } catch (error) {
    if (!canUseDemoFallback(error)) throw error;
    const matchesQuery = !q || `${demoProduct.name} ${demoProduct.brand.name} ${demoProduct.category.name}`.toLowerCase().includes(q.toLowerCase());
    const matchesCategory = !input.category || input.category === demoProduct.category.slug;
    return matchesQuery && matchesCategory ? [demoProduct] : [];
  }
}

export async function getCatalogueCategories() {
  try {
    return await prisma.category.findMany({
      where: { products: { some: { status: "PUBLISHED" } } },
      select: { name: true, slug: true, _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
      orderBy: { name: "asc" },
    });
  } catch (error) {
    if (!canUseDemoFallback(error)) throw error;
    return [{ name: demoProduct.category.name, slug: demoProduct.category.slug, _count: { products: 1 } }];
  }
}

export async function getProductDetail(slug: string) {
  try {
    const product = await prisma.product.findFirst({
      where: { slug, status: "PUBLISHED" },
      select: {
      name: true, slug: true, modelNumber: true, description: true, isDemonstration: true,
      brand: { select: { name: true } }, category: { select: { name: true, slug: true } },
      images: { select: { id: true, url: true, sourceUrl: true, alt: true }, orderBy: [{ sortOrder: "asc" }, { isPrimary: "desc" }] },
      specs: { select: { key: true, value: true, unit: true, verified: true, sourceUrl: true }, orderBy: { key: "asc" } },
      sources: { where: { analysisStatus: "PUBLISHED" }, select: { id: true, title: true, url: true, type: true, publishedAt: true, reviewer: { select: { name: true } }, analyses: { where: { status: "PUBLISHED" }, select: { id: true, summary: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 1 } }, orderBy: { publishedAt: "desc" }, take: 20 },
      findings: { where: { isPublished: true, source: { analysisStatus: "PUBLISHED" } }, select: { id: true, type: true, category: true, title: true, summary: true, confidence: true, reviewerName: true, isAiGenerated: true, sourceUrl: true, source: { select: { title: true, type: true, url: true } } }, orderBy: [{ type: "asc" }, { confidence: "desc" }] },
      },
    });
    return product ? { ...product, isLocalFallback: false } : null;
  } catch (error) {
    if (!canUseDemoFallback(error)) throw error;
    return slug === demoProductDetail.slug ? demoProductDetail : null;
  }
}
