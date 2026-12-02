import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const catalogueSearchSchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  category: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
});

export const productSlugsSchema = z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).min(1).max(4);
export const savedProductSlugsSchema = z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).min(1).max(50);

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
  images: [],
  _count: { sources: 0, findings: 0 },
  ratings: [],
  findings: [],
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
  _count: { sources: 0 },
  images: [],
  issues: [],
  specs: [],
  sources: [],
  findings: [],
  ratings: [],
  reviews: [],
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
      images: { select: { id: true, url: true, alt: true }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
      ratings: { where: { review: { is: { status: "PUBLISHED", isDemonstration: false } } }, select: { overall: true } },
      _count: { select: { sources: { where: { analysisStatus: "PUBLISHED" } }, findings: { where: { isPublished: true, source: { analysisStatus: "PUBLISHED" } } } } },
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

export async function getProductsBySlugs(slugs: readonly string[]) {
  const validSlugs = savedProductSlugsSchema.safeParse([...new Set(slugs)]);
  if (!validSlugs.success) return [];
  try {
    const products = await prisma.product.findMany({
      where: { slug: { in: validSlugs.data }, status: "PUBLISHED" },
      select: {
        id: true, name: true, slug: true, modelNumber: true, isDemonstration: true,
        brand: { select: { name: true } }, category: { select: { name: true, slug: true } },
        images: { select: { id: true, url: true, alt: true }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
        specs: { select: { key: true, value: true, unit: true, sourceUrl: true }, orderBy: { key: "asc" } },
        variants: { select: { id: true, name: true, sku: true, region: true, specs: { select: { key: true, value: true, unit: true, sourceUrl: true }, orderBy: { key: "asc" } } }, orderBy: { name: "asc" } },
        ratings: { where: { review: { is: { status: "PUBLISHED", isDemonstration: false } } }, select: { overall: true } },
        findings: { where: { isPublished: true, source: { analysisStatus: "PUBLISHED" } }, select: { id: true, type: true, title: true, summary: true, severity: true, confidence: true, sourceUrl: true, source: { select: { title: true } } }, orderBy: { confidence: "desc" } },
      },
    });
    return validSlugs.data.flatMap((slug) => {
      const product = products.find((item) => item.slug === slug);
      return product ? [product] : [];
    });
  } catch (error) {
    if (!canUseDemoFallback(error)) throw error;
    return [];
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

export async function getRecentCatalogueProducts() {
  try {
    const recentSources = await prisma.reviewSource.findMany({
      where: { analysisStatus: "PUBLISHED", product: { status: "PUBLISHED" } },
      select: { productId: true },
      distinct: ["productId"],
      orderBy: { updatedAt: "desc" },
      take: 6,
    });
    if (!recentSources.length) return [];
    const recentProductIds = recentSources.map((source) => source.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: recentProductIds }, status: "PUBLISHED" },
      select: {
        id: true, name: true, slug: true, modelNumber: true, isDemonstration: true,
        brand: { select: { name: true } }, category: { select: { name: true } },
        images: { select: { id: true, url: true, alt: true }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
        ratings: { where: { review: { is: { status: "PUBLISHED", isDemonstration: false } } }, select: { overall: true } },
        _count: { select: { sources: { where: { analysisStatus: "PUBLISHED" } }, findings: { where: { isPublished: true, source: { analysisStatus: "PUBLISHED" } } } } },
        findings: { where: { isPublished: true, type: "DISADVANTAGE", source: { analysisStatus: "PUBLISHED" } }, select: { id: true, title: true, confidence: true, severity: true }, orderBy: { confidence: "desc" }, take: 3 },
      },
    });
    return recentProductIds.flatMap((id) => {
      const product = products.find((item) => item.id === id);
      return product ? [product] : [];
    });
  } catch (error) {
    if (!canUseDemoFallback(error)) throw error;
    return [];
  }
}

export async function getPopularProducts() {
  try {
    const products = await prisma.product.findMany({
      where: { status: "PUBLISHED", sources: { some: { analysisStatus: "PUBLISHED" } } },
      select: {
        id: true, name: true, slug: true, modelNumber: true, isDemonstration: true,
        brand: { select: { name: true } }, category: { select: { name: true } },
        images: { select: { id: true, url: true, alt: true }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
        ratings: { where: { review: { is: { status: "PUBLISHED", isDemonstration: false } } }, select: { overall: true } },
        _count: { select: { sources: { where: { analysisStatus: "PUBLISHED" } }, findings: { where: { isPublished: true, source: { analysisStatus: "PUBLISHED" } } } } },
        findings: { where: { isPublished: true, type: "DISADVANTAGE", source: { analysisStatus: "PUBLISHED" } }, select: { id: true, title: true, severity: true }, orderBy: { confidence: "desc" }, take: 3 },
      },
      take: 24,
    });
    return products.sort((a, b) => b._count.sources - a._count.sources).slice(0, 6);
  } catch (error) {
    if (!canUseDemoFallback(error)) throw error;
    return [];
  }
}

export async function getPublishedIssueTrends() {
  try {
    const issues = await prisma.aggregatedIssue.findMany({
      where: { isPublished: true, resolved: false, product: { status: "PUBLISHED" }, evidence: { some: { source: { analysisStatus: "PUBLISHED" } } } },
      select: {
        id: true, title: true, summary: true, severity: true, confidence: true,
        product: { select: { name: true, slug: true, _count: { select: { sources: { where: { analysisStatus: "PUBLISHED" } } } } } },
        evidence: { where: { source: { analysisStatus: "PUBLISHED" } }, select: { source: { select: { id: true } } } },
      },
      orderBy: [{ confidence: "desc" }, { updatedAt: "desc" }],
      take: 6,
    });
    return issues.map((issue) => {
      const evidenceSourceCount = new Set(issue.evidence.map((item) => item.source.id)).size;
      const analyzedSourceCount = issue.product._count.sources;
      return {
        id: issue.id,
        title: issue.title,
        summary: issue.summary,
        severity: issue.severity,
        confidence: issue.confidence,
        sourceCount: evidenceSourceCount,
        product: issue.product,
        mentionShare: analyzedSourceCount > 0 && evidenceSourceCount <= analyzedSourceCount ? evidenceSourceCount / analyzedSourceCount : null,
      };
    });
  } catch (error) {
    if (!canUseDemoFallback(error)) throw error;
    return [];
  }
}

export async function getProductDetail(slug: string) {
  try {
    const product = await prisma.product.findFirst({
      where: { slug, status: "PUBLISHED" },
      select: {
      name: true, slug: true, modelNumber: true, description: true, isDemonstration: true,
      brand: { select: { name: true } }, category: { select: { name: true, slug: true } },
      _count: { select: { sources: { where: { analysisStatus: "PUBLISHED" } } } },
      images: { select: { id: true, url: true, sourceUrl: true, alt: true }, orderBy: [{ sortOrder: "asc" }, { isPrimary: "desc" }] },
      specs: { select: { key: true, value: true, unit: true, verified: true, sourceUrl: true }, orderBy: { key: "asc" } },
      sources: { where: { analysisStatus: "PUBLISHED" }, select: { id: true, title: true, url: true, type: true, publishedAt: true, reviewer: { select: { name: true } }, analyses: { where: { status: "PUBLISHED" }, select: { id: true, summary: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 1 } }, orderBy: { publishedAt: "desc" }, take: 20 },
      issues: { where: { isPublished: true, resolved: false }, select: { id: true, category: true, title: true, summary: true, severity: true, confidence: true, sourceCount: true, evidence: { where: { source: { analysisStatus: "PUBLISHED" } }, select: { id: true, quote: true, note: true, timestampSec: true, source: { select: { title: true, type: true, url: true } } } } }, orderBy: [{ severity: "asc" }, { confidence: "desc" }] },
      ratings: { where: { review: { is: { status: "PUBLISHED", isDemonstration: false } } }, select: { overall: true, performance: true, buildQuality: true, batteryLife: true, displayQuality: true, reliability: true, valueForMoney: true } },
      reviews: { where: { status: "PUBLISHED", isDemonstration: false }, select: { id: true, title: true, body: true, pros: true, cons: true, createdAt: true, user: { select: { name: true } }, rating: { select: { overall: true } } }, orderBy: { createdAt: "desc" }, take: 20 },
      findings: { where: { isPublished: true, source: { analysisStatus: "PUBLISHED" } }, select: { id: true, type: true, category: true, title: true, summary: true, severity: true, confidence: true, reviewerName: true, isAiGenerated: true, sourceUrl: true, source: { select: { title: true, type: true, url: true } } }, orderBy: [{ type: "asc" }, { confidence: "desc" }] },
      },
    });
    return product ? { ...product, isLocalFallback: false } : null;
  } catch (error) {
    if (!canUseDemoFallback(error)) throw error;
    return slug === demoProductDetail.slug ? demoProductDetail : null;
  }
}
