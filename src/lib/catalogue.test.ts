import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const mockedPrisma = vi.hoisted(() => ({
  product: { findMany: vi.fn(), findFirst: vi.fn() },
  category: { findMany: vi.fn() },
  aggregatedIssue: { findMany: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: mockedPrisma }));

import { catalogueSearchSchema, getCatalogueCategories, getProductDetail, getPublishedIssueTrends, searchCatalogue } from "@/lib/catalogue";

describe("catalogue search validation", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("trims the query and accepts a stable category slug", () => {
    expect(catalogueSearchSchema.parse({ q: "  Example laptop ", category: "laptops" })).toEqual({ q: "Example laptop", category: "laptops" });
  });

  it("rejects oversized queries and malformed category filters", () => {
    expect(catalogueSearchSchema.safeParse({ q: "x".repeat(101) }).success).toBe(false);
    expect(catalogueSearchSchema.safeParse({ category: "../laptops" }).success).toBe(false);
  });

  it("uses only the labeled sample catalogue when the local database is offline", async () => {
    vi.stubEnv("NODE_ENV", "development");
    mockedPrisma.product.findMany.mockRejectedValueOnce(new Error("connect ECONNREFUSED 127.0.0.1:5432"));
    mockedPrisma.category.findMany.mockRejectedValueOnce(new Error("Connection refused"));
    mockedPrisma.product.findFirst.mockRejectedValueOnce(new Error("Can't reach database server"));

    const products = await searchCatalogue({ q: "sample", category: undefined });
    const categories = await getCatalogueCategories();
    const product = await getProductDetail("demo-laptop-sample-record");

    expect(products[0]).toMatchObject({ isDemonstration: true, isLocalFallback: true, _count: { findings: 0 } });
    expect(categories[0]).toMatchObject({ slug: "laptops", _count: { products: 1 } });
    expect(product).toMatchObject({ isDemonstration: true, isLocalFallback: true, findings: [], sources: [], specs: [] });
  });

  it("falls back for the known-request Prisma error shown by Next's development overlay", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const prismaError = new Error("");
    prismaError.name = "PrismaClientKnownRequestError";
    mockedPrisma.category.findMany.mockRejectedValueOnce(prismaError);
    await expect(getCatalogueCategories()).resolves.toMatchObject([{ slug: "laptops", _count: { products: 1 } }]);
  });

  it("does not hide database failures in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    mockedPrisma.product.findMany.mockRejectedValueOnce(new Error("Connection refused"));
    await expect(searchCatalogue({ q: "", category: undefined })).rejects.toThrow("Connection refused");
  });

  it("computes issue mention share from unique supporting published sources", async () => {
    mockedPrisma.aggregatedIssue.findMany.mockResolvedValueOnce([{
      id: "issue-1", title: "Warm under load", summary: "Several reviewers reported warmth.", severity: "MEDIUM", confidence: 0.82,
      product: { name: "Example laptop", slug: "example-laptop", _count: { sources: 3 } },
      evidence: [{ source: { id: "source-a" } }, { source: { id: "source-a" } }, { source: { id: "source-b" } }],
    }]);

    await expect(getPublishedIssueTrends()).resolves.toMatchObject([{
      sourceCount: 2,
      mentionShare: 2 / 3,
      product: { _count: { sources: 3 } },
    }]);
  });
});
