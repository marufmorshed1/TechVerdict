import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({ prisma: { $transaction: vi.fn() } }));
vi.mock("@/lib/prisma", () => ({ prisma: mocks.prisma }));

import { processIngestionRequest } from "@/lib/review-ingestion";

const tx = {
  reviewSource: { findUnique: vi.fn(), update: vi.fn() },
  reviewAnalysis: { findFirst: vi.fn(), updateMany: vi.fn() },
  extractedFinding: { updateMany: vi.fn(), deleteMany: vi.fn() },
};

describe("review publication workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tx.reviewSource.findUnique.mockResolvedValue({ id: "source-1", analysisStatus: "REVIEW_REQUIRED" });
    tx.reviewSource.update.mockResolvedValue({ id: "source-1" });
    tx.reviewAnalysis.findFirst.mockResolvedValue({ id: "analysis-1" });
    tx.reviewAnalysis.updateMany.mockResolvedValue({ count: 1 });
    tx.extractedFinding.updateMany.mockResolvedValue({ count: 2 });
    tx.extractedFinding.deleteMany.mockResolvedValue({ count: 2 });
    mocks.prisma.$transaction.mockImplementation(async (callback: (transaction: typeof tx) => Promise<unknown>) => callback(tx));
  });

  it("publishes findings and summaries only after an operator approves a queued source", async () => {
    await expect(processIngestionRequest({ action: "publish", sourceId: "source-1" })).resolves.toEqual({ status: "PUBLISHED" });
    expect(tx.extractedFinding.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { sourceId: "source-1", isAiGenerated: true, isPublished: false }, data: expect.objectContaining({ isPublished: true }) }));
    expect(tx.reviewAnalysis.updateMany).toHaveBeenCalledWith({ where: { sourceId: "source-1", status: "REVIEW_REQUIRED" }, data: { status: "PUBLISHED" } });
    expect(tx.reviewSource.update).toHaveBeenCalledWith({ where: { id: "source-1" }, data: { analysisStatus: "PUBLISHED" } });
  });

  it("deletes unpublished findings when an operator rejects a draft", async () => {
    await expect(processIngestionRequest({ action: "reject", sourceId: "source-1" })).resolves.toEqual({ status: "REJECTED" });
    expect(tx.extractedFinding.deleteMany).toHaveBeenCalledWith({ where: { sourceId: "source-1", isAiGenerated: true, isPublished: false } });
    expect(tx.reviewAnalysis.updateMany).toHaveBeenCalledWith({ where: { sourceId: "source-1", status: "REVIEW_REQUIRED" }, data: { status: "FAILED" } });
    expect(tx.reviewSource.update).toHaveBeenCalledWith({ where: { id: "source-1" }, data: { analysisStatus: "FAILED" } });
  });

  it("refuses publication when the source is no longer awaiting review", async () => {
    tx.reviewSource.findUnique.mockResolvedValue({ id: "source-1", analysisStatus: "PUBLISHED" });
    await expect(processIngestionRequest({ action: "publish", sourceId: "source-1" })).rejects.toThrow("Review source is not awaiting approval.");
    expect(tx.extractedFinding.updateMany).not.toHaveBeenCalled();
  });
});
