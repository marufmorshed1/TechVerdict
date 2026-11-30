import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { ingestionRequestSchema, isIngestionAuthorized, reviewAnalysisOutputSchema } from "@/lib/review-ingestion";

describe("review ingestion validation", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("requires authorized source text and a permission note before summarization", () => {
    expect(ingestionRequestSchema.safeParse({ action: "summarize", sourceId: "abc", authorizedText: "A reviewer says the battery lasts all day and the fan is loud.".repeat(3) }).success).toBe(false);
    expect(ingestionRequestSchema.safeParse({ action: "summarize", sourceId: "abc", authorizedText: "A reviewer says the battery lasts all day and the fan is loud.".repeat(3), permissionNote: "Publisher license allows AI analysis." }).success).toBe(true);
  });

  it("requires a conventional product slug for source discovery", () => {
    expect(ingestionRequestSchema.safeParse({ action: "discover-youtube", productSlug: "Demo Product", query: "laptop review" }).success).toBe(false);
    expect(ingestionRequestSchema.safeParse({ action: "discover-youtube", productSlug: "demo-product", query: "laptop review" }).success).toBe(true);
  });

  it("keeps provider auth closed without a token and checks configured tokens safely", () => {
    vi.stubEnv("INGESTION_ADMIN_TOKEN", "a-long-example-test-token-value-that-is-not-real");
    expect(isIngestionAuthorized(null)).toBe(false);
    expect(isIngestionAuthorized("incorrect")).toBe(false);
    expect(isIngestionAuthorized("a-long-example-test-token-value-that-is-not-real")).toBe(true);
  });

  it("rejects unsupported structured claims and confidence values", () => {
    const invalid = { summary: "Summary", pros: [{ title: "Fast", summary: "The reviewer measured strong performance.", category: "PERFORMANCE", confidence: 1.5 }], cons: [] };
    expect(reviewAnalysisOutputSchema.safeParse(invalid).success).toBe(false);
  });
});
