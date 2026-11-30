import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ThumbsUp, ThumbsDown } from "lucide-react";
import { notFound } from "next/navigation";
import { getProductDetail } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  return { title: product?.name ?? "Product not found" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  if (!product) notFound();

  const pros = product.findings.filter((finding) => finding.type === "ADVANTAGE");
  const cons = product.findings.filter((finding) => finding.type === "DISADVANTAGE");
  const reviewSummaries = product.sources.flatMap((source) => source.analyses.map((analysis) => ({ ...analysis, source })));
  const productImage = product.images[0];

  return <main className="product-detail-page">
    <Link className="back-link" href={`/products?category=${product.category.slug}`}><ArrowLeft size={15} /> Back to {product.category.name}</Link>
    {product.isLocalFallback && <p className="database-fallback-notice">PostgreSQL is offline. This is a local demonstration preview; live catalogue data is not available.</p>}
    {product.isDemonstration && <p className="demo-notice">DEMONSTRATION CATALOGUE RECORD</p>}
    <div className={`product-hero-layout${productImage ? " has-product-image" : ""}`}>
      <div className="product-hero-copy">
        <p className="product-detail-category">{product.brand.name} / {product.category.name}</p><h1>{product.name}</h1>{product.modelNumber && <p className="detail-model">Model {product.modelNumber}</p>}
        {product.description && <p className="detail-description">{product.description}</p>}
      </div>
      {productImage && <figure className="product-hero-image">
        <Image src={productImage.url} alt={productImage.alt ?? `${product.name} product image`} width={1600} height={1000} sizes="(max-width: 700px) 100vw, 50vw" unoptimized />
        <figcaption>Manufacturer image · <a href={productImage.url} target="_blank" rel="noreferrer">Acer Store</a></figcaption>
      </figure>}
    </div>
    <div className="pros-cons-grid">
      <section className="finding-panel"><h2><ThumbsUp size={18} /> Pros</h2>{pros.length ? pros.map((finding) => <article className="finding-card" key={finding.id}><span>{finding.category.replaceAll("_", " ")}</span><h3>{finding.title}</h3><p>{finding.summary}</p><p className="finding-attribution">{finding.isAiGenerated ? "AI-assisted summary · human reviewed" : "Reviewer finding"}{finding.reviewerName ? ` · ${finding.reviewerName}` : ""}</p><a href={finding.sourceUrl} target="_blank" rel="noreferrer">{finding.source.title} <ArrowUpRight size={13} /></a></article>) : <p className="no-findings">No reviewed pros have been published for this product yet.</p>}</section>
      <section className="finding-panel"><h2><ThumbsDown size={18} /> Cons</h2>{cons.length ? cons.map((finding) => <article className="finding-card" key={finding.id}><span>{finding.category.replaceAll("_", " ")}</span><h3>{finding.title}</h3><p>{finding.summary}</p><p className="finding-attribution">{finding.isAiGenerated ? "AI-assisted summary · human reviewed" : "Reviewer finding"}{finding.reviewerName ? ` · ${finding.reviewerName}` : ""}</p><a href={finding.sourceUrl} target="_blank" rel="noreferrer">{finding.source.title} <ArrowUpRight size={13} /></a></article>) : <p className="no-findings">No reviewed cons have been published for this product yet.</p>}</section>
    </div>
    {reviewSummaries.length > 0 && <section className="review-summaries"><h2>Review summaries</h2><p className="summary-disclaimer">AI-assisted summaries of individual reviews, checked by an editor. These are source-specific views, not overall consensus.</p>{reviewSummaries.map((analysis) => <article key={analysis.id}><p className="summary-byline">{analysis.source.reviewer?.name ?? analysis.source.type} · <a href={analysis.source.url} target="_blank" rel="noreferrer">{analysis.source.title} <ArrowUpRight size={12} /></a></p><p>{analysis.summary}</p></article>)}</section>}
    {product.specs.length > 0 && <section className="specs-section"><h2>Specifications</h2><dl>{product.specs.map((spec) => <div key={spec.key}><dt>{spec.key}</dt><dd>{spec.value}{spec.unit ? ` ${spec.unit}` : ""}{spec.verified ? <span>Verified</span> : <span>Unverified</span>}</dd></div>)}</dl></section>}
    <section className="source-list"><h2>Sources</h2>{product.sources.length ? product.sources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer"><span>{source.type}</span>{source.title}<ArrowUpRight size={14} /></a>) : <p>No source analysis has been approved for publication yet.</p>}</section>
    <p className="catalogue-note">AI-assisted findings and summaries stay unpublished until human review. Every published point links to its original source.</p>
  </main>;
}
