import { describe, expect, it } from "vitest";
import { allExpansionSeeds, expandedLaptopSeeds } from "../../prisma/catalogue-expansion.js";

describe("demonstration catalogue expansion", () => {
  it("includes at least 100 laptop configurations from 2024 or 2025", () => {
    const recentLaptops = expandedLaptopSeeds.filter((product) => /\((2024|2025)\)$/u.test(product.name));

    expect(recentLaptops.length).toBeGreaterThanOrEqual(100);
  });

  it("includes products beyond laptops", () => {
    expect(allExpansionSeeds.length - expandedLaptopSeeds.length).toBeGreaterThanOrEqual(20);
  });

  it("uses unique stable slugs across the full catalogue", () => {
    const slugs = allExpansionSeeds.map((product) => product.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
    }
  });

  it("links every seeded specification to an HTTPS source", () => {
    for (const product of allExpansionSeeds) {
      expect(product.specs.length, product.slug).toBeGreaterThan(0);
      for (const [, , sourceUrl] of product.specs) {
        expect(sourceUrl, product.slug).toMatch(/^https:\/\//u);
      }
    }
  });
});
