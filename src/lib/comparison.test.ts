import { describe, expect, it } from "vitest";
import { comparisonEdge, filterComparisonSuggestions } from "@/lib/comparison";

const catalogue = [
  { slug: "laptop-a", category: { slug: "laptops" } },
  { slug: "laptop-b", category: { slug: "laptops" } },
  { slug: "watch-a", category: { slug: "smartwatches" } },
];

describe("comparison suggestions", () => {
  it("limits suggestions to the categories already selected and excludes selected products", () => {
    const suggestions = filterComparisonSuggestions(catalogue, ["laptop-a"], ["laptops"]);

    expect(suggestions.map((product) => product.slug)).toEqual(["laptop-b"]);
  });

  it("allows matching products from multiple selected categories", () => {
    const suggestions = filterComparisonSuggestions(catalogue, [], ["laptops", "smartwatches"]);

    expect(suggestions.map((product) => product.slug)).toEqual(["laptop-a", "laptop-b", "watch-a"]);
  });

  it("keeps all categories available before a product is selected", () => {
    expect(filterComparisonSuggestions(catalogue, [], []).map((product) => product.slug)).toEqual([
      "laptop-a",
      "laptop-b",
      "watch-a",
    ]);
  });
});

describe("comparison edges", () => {
  it("ranks battery runtimes from the same named reviewer test", () => {
    const result = comparisonEdge(
      "Battery life (Tom's Hardware mixed-use Wi-Fi test)",
      ["6 h 13 min — RTX 4070 review unit", "6 h 45 min — RTX 4070 review unit"],
      ["Alienware m16 R2", "ROG Zephyrus G14"],
    );

    expect(result).toBe("ROG Zephyrus G14 — 32 min longer in this reviewer test");
  });

  it("does not rank battery life when a duration is missing", () => {
    const result = comparisonEdge(
      "Battery life (Tom's Hardware mixed-use Wi-Fi test)",
      ["6 h 13 min", "—"],
      ["Alienware m16 R2", "Other laptop"],
    );

    expect(result).toBe("Not enough comparable detail to rank");
  });
});
