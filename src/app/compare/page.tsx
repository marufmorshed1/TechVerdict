import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Scale, TriangleAlert, Plus } from "lucide-react";
import Image from "next/image";
import { getProductsBySlugs, productSlugsSchema, searchCatalogue } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Compare products" };
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function canonicalSpecKey(key: string) {
  const normalized = key.trim().replace(/\s+options?$/i, "").toLowerCase();
  const labels: Record<string, string> = {
    display: "Display",
    graphics: "Graphics",
    memory: "Memory",
    processor: "Processor",
    storage: "Storage",
  };
  return labels[normalized] ?? key.trim().replace(/\s+options?$/i, "");
}

function specIdentity(key: string) {
  return canonicalSpecKey(key).toLowerCase();
}

function comparisonEdge(key: string, values: readonly string[], productNames: readonly string[]) {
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

export default async function ComparePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const value = typeof params.products === "string" ? params.products.split(",") : [];
  const parsed = productSlugsSchema.safeParse(value);
  const products = parsed.success ? await getProductsBySlugs(parsed.data) : [];
  const selectedVariantIds = new Map(products.map((product) => [product.slug, typeof params[`variant_${product.slug}`] === "string" ? params[`variant_${product.slug}`] as string : ""]));
  const optionParam = (slug: string, key: string) => `option_${slug}_${key.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
  const specsByProduct = products.map((product) => {
    const variant = product.variants.find((item) => item.id === selectedVariantIds.get(product.slug));
    const overriddenKeys = new Set(variant?.specs.map((spec) => spec.key) ?? []);
    return variant ? [...product.specs.filter((spec) => !overriddenKeys.has(spec.key)), ...variant.specs] : product.specs;
  });
  const optionChoices = specsByProduct.map((specs) => specs.flatMap((spec) => {
    const options = spec.value.split(/\s+or\s+/i).map((item) => item.trim()).filter(Boolean);
    return options.length > 1 ? [{ key: spec.key, options }] : [];
  }));
  const selectedOptions = new Map(products.flatMap((product, productIndex) => optionChoices[productIndex].map((choice) => {
    const name = optionParam(product.slug, choice.key);
    const raw = typeof params[name] === "string" ? Number(params[name]) : 0;
    return [`${product.slug}:${choice.key}`, Number.isInteger(raw) && raw >= 0 && raw < choice.options.length ? raw : 0] as const;
  })));
  const selectedSlugs = products.map((product) => product.slug);
  const catalogue = await searchCatalogue({ q: "", category: undefined });
  const suggestions = catalogue.filter((item) => !selectedSlugs.includes(item.slug)).slice(0, 6);
  const compareHref = (slugs: readonly string[]) => {
    const query = new URLSearchParams({ products: slugs.join(",") });
    products.forEach((product, index) => {
      if (!slugs.includes(product.slug)) return;
      query.set(`variant_${product.slug}`, selectedVariantIds.get(product.slug) ?? "");
      optionChoices[index].forEach((choice) => query.set(optionParam(product.slug, choice.key), String(selectedOptions.get(`${product.slug}:${choice.key}`) ?? 0)));
    });
    return `/compare?${query.toString()}`;
  };
  const suggestedHref = (slug: string) => compareHref([...selectedSlugs, slug]);
  const removableHref = (slug: string) => compareHref(selectedSlugs.filter((selected) => selected !== slug));
  const specKeys = [...new Map(specsByProduct.flatMap((specs) => specs.map((spec) => [specIdentity(spec.key), canonicalSpecKey(spec.key)] as const))).entries()];
  const comparisonSpecKeys = specKeys.filter(([identity]) => !["release year", "release date"].includes(identity));
  const rowSpecs = comparisonSpecKeys.map(([identity, key]) => {
    const rowProductSpecs = specsByProduct.map((specs) => specs.find((item) => specIdentity(item.key) === identity));
    const values = products.map((product, index) => {
      const spec = rowProductSpecs[index];
      if (!spec) return "—";
      const choices = spec.value.split(/\s+or\s+/i).map((item) => item.trim()).filter(Boolean);
      const choice = selectedOptions.get(`${product.slug}:${spec.key}`) ?? 0;
      return choices.length > 1 ? choices[Math.min(choice, choices.length - 1)] : `${spec.value}${spec.unit ? ` ${spec.unit}` : ""}`;
    });
    return { key, values, specs: rowProductSpecs, differs: new Set(values).size > 1 };
  });
  const ratingAverages = products.map((product) => product.ratings.length ? product.ratings.reduce((sum, rating) => sum + rating.overall, 0) / product.ratings.length : null);
  return <main className="compare-page">
    <Link className="back-link" href="/products"><ArrowLeft size={16} /> Back to catalogue</Link>
    <p className="eyebrow"><Scale size={15} /> PRODUCT COMPARISON</p><h1>Compare the details</h1><p className="page-intro">Specifications and reviewed findings stay tied to each product. No community score is shown until ratings are available.</p>
    {products.length < 2 && <section className="compare-suggestions" aria-labelledby="compare-suggestions-heading"><div className="section-heading"><div><p className="section-kicker">BUILD A COMPARISON</p><h2 id="compare-suggestions-heading">Suggested products</h2></div><Link href="/products">Browse all products</Link></div><p className="compare-difference-note">{products.length ? `Add a product to compare with ${products[0].name}.` : "Choose two products to see their specifications and reviewed findings side by side."} You can compare up to four.</p>{suggestions.length ? <div className="compare-suggestion-grid">{suggestions.map((item) => <article key={item.slug}><div><span>{item.brand.name} · {item.category.name}</span><h3>{item.name}</h3><small>{item.modelNumber ?? "Model details vary by configuration"}</small>{item.isDemonstration && <em>Demo record</em>}</div><Link aria-label={`Add ${item.name} to comparison`} href={suggestedHref(item.slug)}><Plus size={15} /> Add</Link></article>)}</div> : <div className="empty-panel"><Scale size={18} /><div><h3>No more products available</h3><p>All available products are already selected.</p></div></div>}</section>}
    {products.length < 2 ? <div className="empty-panel"><Scale size={20} /><div><h2>{products.length ? "One more product to compare" : "Choose at least two products"}</h2><p>Pick a suggestion above or browse the catalogue. You can compare up to four products.</p></div><Link href="/products">Browse catalogue</Link></div> : <>
      <div className="compare-header-grid" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(220px, 1fr))` }}>{products.map((product) => <article className="compare-product-head" key={product.id}>
        <div className="product-card-image">{product.images[0] ? <Image src={product.images[0].url} alt={product.images[0].alt ?? product.name} width={720} height={450} unoptimized /> : <div className="image-placeholder"><Scale size={20} /><span>Image unavailable</span></div>}</div>
        <p className="product-category">{product.brand.name} / {product.category.name}</p><h2><Link href={`/products/${product.slug}`}>{product.name}</Link></h2>{product.variants.length > 0 && <form className="variant-select-form" action="/compare" method="get"><input type="hidden" name="products" value={selectedSlugs.join(",")} />{products.map((other) => <span key={other.slug}><input type="hidden" name={`variant_${other.slug}`} value={other.slug === product.slug ? undefined : selectedVariantIds.get(other.slug) ?? ""} />{optionChoices[products.indexOf(other)].map((choice) => <input key={choice.key} type="hidden" name={optionParam(other.slug, choice.key)} value={selectedOptions.get(`${other.slug}:${choice.key}`) ?? 0} />)}</span>)}<label htmlFor={`variant-${product.slug}`}>Product variant</label><select id={`variant-${product.slug}`} name={`variant_${product.slug}`} defaultValue={selectedVariantIds.get(product.slug) ?? ""}><option value="">Base product specs</option>{product.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.name}{variant.region ? ` · ${variant.region}` : ""}{variant.sku ? ` · ${variant.sku}` : ""}</option>)}</select><button type="submit">Update</button></form>}{ratingAverages[products.indexOf(product)] !== null && <p className="compare-rating">{ratingAverages[products.indexOf(product)]?.toFixed(1)} / 5 community · {product.ratings.length} ratings</p>}<div className="compare-product-actions">{product.isDemonstration && <span className="demo-tag">Demo record</span>}<Link className="compare-remove-link" href={removableHref(product.slug)}>Remove</Link></div>
      </article>)}</div>
      {products.length < 4 && <section className="compare-inline-suggestions" aria-labelledby="add-compare-product-heading"><div className="section-heading"><div><p className="section-kicker">EXPAND COMPARISON</p><h2 id="add-compare-product-heading">Add another product</h2></div><span className="section-status">{4 - products.length} {4 - products.length === 1 ? "SLOT" : "SLOTS"} AVAILABLE</span></div>{suggestions.length ? <div className="compare-suggestion-grid">{suggestions.map((item) => <article key={item.slug}><div><span>{item.brand.name} · {item.category.name}</span><h3>{item.name}</h3><small>{item.modelNumber ?? "Model details vary by configuration"}</small>{item.isDemonstration && <em>Demo record</em>}</div><Link className="compare-add-link" aria-label={`Add ${item.name} to comparison`} href={suggestedHref(item.slug)}><Plus size={15} /> Add</Link></article>)}</div> : <p className="compare-difference-note">There are no other catalogue products to add.</p>}</section>}
      <section className="compare-table-section"><h2>Specifications</h2><p className="compare-difference-note">Choose available CPU, GPU, display, or other options directly in their rows. Advantages describe each specification; screen size and similar trade-offs depend on preference.</p><div className="compare-table-wrap"><table className="compare-table"><thead><tr><th scope="col">Specification</th>{products.map((product) => <th scope="col" key={product.id}>{product.name}</th>)}<th scope="col">Relative advantage</th></tr></thead><tbody>{rowSpecs.map((row) => <tr key={row.key}><th scope="row">{row.key}</th>{row.values.map((value, index) => { const product = products[index]; const spec = row.specs[index]; const choices = spec?.value.split(/\s+or\s+/i).map((item) => item.trim()).filter(Boolean) ?? []; return <td className={row.differs ? "compare-different" : undefined} key={product.id}>{choices.length > 1 ? <form className="spec-option-form" action="/compare" method="get"><input type="hidden" name="products" value={selectedSlugs.join(",")} />{products.map((other) => <span key={other.slug}><input type="hidden" name={`variant_${other.slug}`} value={selectedVariantIds.get(other.slug) ?? ""} />{optionChoices[products.indexOf(other)].filter((choice) => other.slug !== product.slug || choice.key !== spec?.key).map((choice) => <input key={choice.key} type="hidden" name={optionParam(other.slug, choice.key)} value={selectedOptions.get(`${other.slug}:${choice.key}`) ?? 0} />)}</span>)}<select aria-label={`${product.name} ${row.key} option`} name={optionParam(product.slug, spec?.key ?? row.key)} defaultValue={String(selectedOptions.get(`${product.slug}:${spec?.key ?? row.key}`) ?? 0)}>{choices.map((option, optionIndex) => <option key={optionIndex} value={optionIndex}>{option}</option>)}</select><button type="submit">Apply</button></form> : value}</td>; })}<td className="compare-edge">{comparisonEdge(row.key, row.values, products.map((product) => product.name))}</td></tr>)}</tbody></table></div></section>
      {(["DISADVANTAGE", "ADVANTAGE"] as const).map((type) => <section className="compare-table-section" key={type}><h2>{type === "DISADVANTAGE" ? "Reported disadvantages" : "Reported advantages"}</h2><div className="compare-findings-grid" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(220px, 1fr))` }}>{products.map((product) => { const findings = product.findings.filter((item) => item.type === type); return <article className="compare-finding-column" key={product.id}><h3>{product.name}</h3>{findings.length ? findings.map((finding) => <p key={finding.id}><TriangleAlert size={14} /><span>{finding.title}<small>{finding.severity ? `${finding.severity.toLowerCase()} severity · ` : ""}{Math.round(finding.confidence * 100)}% confidence · <a href={finding.sourceUrl} target="_blank" rel="noreferrer">{finding.source.title}</a></small></span></p>) : <p>No published {type === "DISADVANTAGE" ? "disadvantages" : "advantages"}.</p>}</article>; })}</div><p className="catalogue-note">Findings remain linked to their source. Reviewer mentions do not represent product failure rates.</p></section>)}
    </>}
  </main>;
}
