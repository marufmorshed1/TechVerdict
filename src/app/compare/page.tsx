import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Scale, TriangleAlert } from "lucide-react";
import Image from "next/image";
import { getProductsBySlugs, productSlugsSchema } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Compare products" };
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ComparePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const value = typeof params.products === "string" ? params.products.split(",") : [];
  const parsed = productSlugsSchema.safeParse(value);
  const products = parsed.success ? await getProductsBySlugs(parsed.data) : [];
  const rowSpecs = [...new Set(products.flatMap((product) => product.specs.map((spec) => spec.key)))].map((key) => {
    const values = products.map((product) => {
      const spec = product.specs.find((item) => item.key === key);
      return spec ? `${spec.value}${spec.unit ? ` ${spec.unit}` : ""}` : "—";
    });
    return { key, values, differs: new Set(values).size > 1 };
  });
  const ratingAverages = products.map((product) => product.ratings.length ? product.ratings.reduce((sum, rating) => sum + rating.overall, 0) / product.ratings.length : null);
  return <main className="compare-page">
    <Link className="back-link" href="/products"><ArrowLeft size={16} /> Back to catalogue</Link>
    <p className="eyebrow"><Scale size={15} /> PRODUCT COMPARISON</p><h1>Compare the details</h1><p className="page-intro">Specifications and reviewed findings stay tied to each product. No community score is shown until ratings are available.</p>
    {products.length < 2 ? <div className="empty-panel"><Scale size={20} /><div><h2>Choose at least two products</h2><p>Use Compare on product cards to build a side-by-side view. You can compare up to four products.</p></div><Link href="/products">Browse catalogue</Link></div> : <>
      <div className="compare-header-grid" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(220px, 1fr))` }}>{products.map((product) => <article className="compare-product-head" key={product.id}>
        <div className="product-card-image">{product.images[0] ? <Image src={product.images[0].url} alt={product.images[0].alt ?? product.name} width={720} height={450} unoptimized /> : <div className="image-placeholder"><Scale size={20} /><span>Image unavailable</span></div>}</div>
        <p className="product-category">{product.brand.name} / {product.category.name}</p><h2><Link href={`/products/${product.slug}`}>{product.name}</Link></h2>{ratingAverages[products.indexOf(product)] !== null && <p className="compare-rating">{ratingAverages[products.indexOf(product)]?.toFixed(1)} / 5 community · {product.ratings.length} ratings</p>}{product.isDemonstration && <span className="demo-tag">Demo record</span>}
      </article>)}</div>
      <section className="compare-table-section"><h2>Specifications</h2><p className="compare-difference-note">Values that differ are highlighted. A dash means no published specification.</p><div className="compare-table-wrap"><table className="compare-table"><thead><tr><th scope="col">Specification</th>{products.map((product) => <th scope="col" key={product.id}>{product.name}</th>)}</tr></thead><tbody>{rowSpecs.map((row) => <tr key={row.key}><th scope="row">{row.key}</th>{row.values.map((value, index) => <td className={row.differs ? "compare-different" : undefined} key={products[index].id}>{value}</td>)}</tr>)}</tbody></table></div></section>
      {(["DISADVANTAGE", "ADVANTAGE"] as const).map((type) => <section className="compare-table-section" key={type}><h2>{type === "DISADVANTAGE" ? "Reported disadvantages" : "Reported advantages"}</h2><div className="compare-findings-grid" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(220px, 1fr))` }}>{products.map((product) => { const findings = product.findings.filter((item) => item.type === type); return <article className="compare-finding-column" key={product.id}><h3>{product.name}</h3>{findings.length ? findings.map((finding) => <p key={finding.id}><TriangleAlert size={14} /><span>{finding.title}<small>{finding.severity ? `${finding.severity.toLowerCase()} severity · ` : ""}{Math.round(finding.confidence * 100)}% confidence · <a href={finding.sourceUrl} target="_blank" rel="noreferrer">{finding.source.title}</a></small></span></p>) : <p>No published {type === "DISADVANTAGE" ? "disadvantages" : "advantages"}.</p>}</article>; })}</div><p className="catalogue-note">Findings remain linked to their source. Reviewer mentions do not represent product failure rates.</p></section>)}
    </>}
  </main>;
}
