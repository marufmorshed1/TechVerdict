export function filterComparisonSuggestions<T extends { slug: string; category: { slug: string } }>(
  catalogue: readonly T[],
  selectedSlugs: readonly string[],
  selectedCategorySlugs: readonly string[],
): T[] {
  const selected = new Set(selectedSlugs);
  const categories = new Set(selectedCategorySlugs);

  return catalogue.filter((product) =>
    !selected.has(product.slug) && (categories.size === 0 || categories.has(product.category.slug)),
  );
}

export function comparisonEdge(key: string, values: readonly string[], productNames: readonly string[]): string {
  const normalized = values.map((value) => value.trim().toLowerCase());
  if (normalized.every((value) => value === normalized[0])) return "Same published specification";

  const rankNumeric = (pattern: RegExp, higherIsBetter: boolean, unit?: string) => {
    const matches = values.map((value) => value.match(pattern));
    if (matches.some((match) => !match)) return null;
    const amounts = matches.map((match) => Number(match?.[1]) * (match?.[2]?.toLowerCase() === "tb" ? 1024 : 1));
    if (new Set(matches.map((match) => match?.[2]?.toLowerCase())).size > 1 && !unit) return null;
    const best = (higherIsBetter ? Math.max : Math.min)(...amounts);
    const winners = amounts.flatMap((amount, index) => amount === best ? [productNames[index]] : []);
    return winners.length === productNames.length ? "Tie" : winners.length === 1 ? `${winners[0]} — ${higherIsBetter ? "higher" : "lower"} ${key.toLowerCase()}` : null;
  };

  if (/battery life.*tom's hardware/i.test(key)) {
    const runtimes = values.map((value) => {
      const match = value.match(/(\d+)\s*h(?:ours?)?(?:\s*(\d+)\s*m(?:in(?:utes?)?)?)?/i);
      return match ? Number(match[1]) * 60 + Number(match[2] ?? 0) : null;
    });
    if (runtimes.every((runtime): runtime is number => runtime !== null)) {
      const longest = Math.max(...runtimes);
      const winners = runtimes.flatMap((runtime, index) => runtime === longest ? [productNames[index]] : []);
      if (winners.length === productNames.length) return "Similar measured battery life";
      const difference = Math.max(...runtimes) - Math.min(...runtimes);
      return `${winners[0]} — ${difference} min longer in this reviewer test`;
    }
  }

  if (/display|screen|panel/.test(key.toLowerCase())) {
    const oled = values.map((value) => /oled|amoled/i.test(value));
    if (oled.filter(Boolean).length === 1) return `${productNames[oled.findIndex(Boolean)]} — OLED panel option`;
    const size = rankNumeric(/(\d+(?:\.\d+)?)\s*[- ]?inch/i, true);
    if (size && size !== "Tie") return `${size} · larger screen is preference-dependent`;
  }
  if (normalized.some((value) => /varies|configuration|options/i.test(value))) return "Configuration details are incomplete";
  if (/memory|ram|storage|capacity/.test(key.toLowerCase())) {
    const capacity = rankNumeric(/(\d+(?:\.\d+)?)\s*(tb|gb)\b/i, true);
    if (capacity) return capacity;
  }
  if (/weight|thickness|response time/.test(key.toLowerCase())) {
    const lower = rankNumeric(/(\d+(?:\.\d+)?)\s*([a-z]+)?/i, false);
    if (lower) return lower;
  }
  if (/release year|year/.test(key.toLowerCase())) {
    const newer = rankNumeric(/(\d{4})/, true);
    if (newer) return newer.replace("higher", "newer");
  }
  if (/processor|cpu/.test(key.toLowerCase())) {
    const tiers = values.map((value) => value.match(/(?:core\s+ultra|ryzen|core\s+i)\s*([3579])/i));
    if (tiers.every(Boolean) && new Set(values.map((value) => (value.match(/intel|amd/i) ?? [""])[0].toLowerCase())).size === 1) {
      const highest = Math.max(...tiers.map((match) => Number(match?.[1])));
      const winners = tiers.flatMap((match, index) => Number(match?.[1]) === highest ? [productNames[index]] : []);
      return winners.length === 1 ? `${winners[0]} — higher processor tier` : "Same processor tier";
    }
  }
  if (/graphics|gpu/.test(key.toLowerCase())) {
    const models = values.map((value) => value.match(/\b(rtx|rx)\s*(\d{4})\b/i));
    if (models.every(Boolean) && new Set(models.map((match) => match?.[1]?.toLowerCase())).size === 1) {
      const highest = Math.max(...models.map((match) => Number(match?.[2])));
      const winners = models.flatMap((match, index) => Number(match?.[2]) === highest ? [productNames[index]] : []);
      return winners.length === 1 ? `${winners[0]} — higher GPU model tier` : "Same GPU tier";
    }
  }
  return "Not enough comparable detail to rank";
}
