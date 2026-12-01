import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ThumbsUp, ThumbsDown } from "lucide-react";
import { notFound } from "next/navigation";
import { getProductDetail } from "@/lib/catalogue";
import { ProductPhotoGallery } from "@/components/product-photo-gallery";
import { ProductActions } from "@/components/product-actions";
import { RatingDistribution } from "@/components/rating-distribution";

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
  const averageRating = product.ratings.length ? product.ratings.reduce((sum, rating) => sum + rating.overall, 0) / product.ratings.length : null;
  return <main className="product-detail-page">
    <Link className="back-link" href={`/products?category=${product.category.slug}`}><ArrowLeft size={15} /> Back to {product.category.name}</Link>
    {product.isLocalFallback && <p className="database-fallback-notice">PostgreSQL is offline. This is a local demonstration preview; live catalogue data is not available.</p>}
    {product.isDemonstration && <p className="demo-notice">DEMONSTRATION CATALOGUE RECORD</p>}
    <div className={`product-hero-layout${product.images.length > 0 ? " has-product-image" : ""}`}>
      <div className="product-hero-copy">
        <p className="product-detail-category">{product.brand.name} / {product.category.name}</p><h1>{product.name}</h1>{product.modelNumber && <p className="detail-model">Model {product.modelNumber}</p>}
        {product.description && <p className="detail-description">{product.description}</p>}
        <ProductActions slug={product.slug} />
      </div>
      {product.images.length > 0 && <ProductPhotoGallery photos={product.images} productName={product.name} />}
    </div>
    <nav className="product-section-nav" aria-label="On this page"><a href="#community">Community</a><a href="#disadvantages">Disadvantages</a><a href="#advantages">Advantages</a><a href="#reviews">Reviews</a><a href="#specifications">Specifications</a><a href="#sources">Sources</a></nav>
    <section className="community-section" id="community"><div className="section-heading"><div><p className="section-kicker">COMMUNITY OPINION</p><h2>Owner ratings and reviews</h2></div><span className="section-status">DEMO REVIEWS EXCLUDED</span></div>
      {averageRating !== null ? <div className="community-rating-layout"><div className="community-rating-summary"><strong>{averageRating.toFixed(1)}<span>/ 5</span></strong><span>Based on {product.ratings.length} published {product.ratings.length === 1 ? "rating" : "ratings"}</span></div><RatingDistribution ratings={product.ratings} /></div> : <p className="community-empty">No published owner ratings yet. Reviewer findings below are kept separate from community opinion.</p>}
      {product.reviews.length ? <div className="community-review-list">{product.reviews.map((review) => <article className="community-review-card" key={review.id}><div className="community-review-byline"><h3>{review.title}</h3><span>{review.rating ? `${review.rating.overall}/5` : "No rating"} · {review.user.name ?? "Community member"}</span></div><p>{review.body}</p>{review.pros.length > 0 && <p><strong>Pros:</strong> {review.pros.join(" · ")}</p>}{review.cons.length > 0 && <p><strong>Cons:</strong> {review.cons.join(" · ")}</p>}</article>)}</div> : <p className="community-empty">No published community reviews yet.</p>}
    </section>
    {product.issues.length > 0 && <section className="finding-section" id="reviewer-consensus" aria-labelledby="aggregate-issues-heading"><div className="section-heading"><div><p className="section-kicker">CROSS-SOURCE REVIEWER REPORTS</p><h2 id="aggregate-issues-heading">Recurring reported issues</h2></div></div><div className="finding-grid">{product.issues.map((issue) => { const sourceCount = new Set(issue.evidence.map((item) => item.source.url)).size; const share = sourceCount <= product._count.sources && product._count.sources > 0 ? sourceCount / product._count.sources : null; return <article className={`finding-card issue-card severity-${issue.severity.toLowerCase()}`} key={issue.id}><div className="issue-card-meta"><span className="issue-indicator" />{issue.category.replaceAll("_", " ")} · {issue.severity.toLowerCase()} severity</div><h3>{issue.title}</h3><p>{issue.summary}</p><div className="evidence-meta"><span>{Math.round(issue.confidence * 100)}% confidence</span><span>{sourceCount} supporting {sourceCount === 1 ? "source" : "sources"}</span></div>{share !== null && <div className="mention-share"><div><span>Analysed review sources mentioning this issue</span><strong>{sourceCount} / {product._count.sources}</strong></div><progress value={share} max={1} aria-label={`${Math.round(share * 100)} percent of analysed review sources mention this issue`} /></div>}<details className="issue-evidence"><summary>View source evidence</summary>{issue.evidence.map((evidence) => <div className="evidence-item" key={evidence.id}><a href={evidence.timestampSec === null ? evidence.source.url : `${evidence.source.url}${evidence.source.url.includes("?") ? "&" : "?"}t=${evidence.timestampSec}`} target="_blank" rel="noreferrer">{evidence.source.title} <ArrowUpRight size={13} /></a>{evidence.quote && <blockquote>{evidence.quote}</blockquote>}{evidence.note && <p>{evidence.note}</p>}{evidence.timestampSec !== null && <small>Timestamp: {Math.floor(evidence.timestampSec / 60)}:{String(evidence.timestampSec % 60).padStart(2, "0")}</small>}</div>)}</details><p className="issue-trend-note">Reviewer mention share is not a product failure rate.</p></article>; })}</div></section>}
    <section className="finding-section" aria-labelledby="ai-verdict-heading"><div className="section-heading"><div><p className="section-kicker">AI CONCLUSION</p><h2 id="ai-verdict-heading">AI-generated verdict</h2></div></div><div className="empty-panel"><ArrowUpRight size={18} /><div><h3>No separate AI verdict published</h3><p>Published AI-assisted summaries stay attached to individual reviews. A product-wide conclusion will appear only when supported and editorially reviewed.</p></div></div></section>
    <section className="finding-section" id="disadvantages"><div className="section-heading"><div><p className="section-kicker">REVIEWER REPORTED</p><h2><ThumbsDown size={20} /> Major disadvantages</h2></div><span className="section-status">SOURCE LINKED</span></div>
      {cons.length ? <div className="finding-grid">{cons.map((finding) => <article className="finding-card issue-card" key={finding.id}><div className="issue-card-meta"><span className="issue-indicator" />{finding.category.replaceAll("_", " ")}</div><h3>{finding.title}</h3><p>{finding.summary}</p><div className="evidence-meta"><span>{Math.round(finding.confidence * 100)}% evidence confidence</span><span>1 supporting review</span></div><p className="finding-attribution">{finding.isAiGenerated ? "AI-assisted summary · human reviewed" : "Reviewer finding"}{finding.reviewerName ? ` · ${finding.reviewerName}` : ""}</p><a href={finding.sourceUrl} target="_blank" rel="noreferrer">{finding.source.title} <ArrowUpRight size={14} /></a></article>)}</div> : <div className="empty-panel"><ThumbsDown size={20} /><div><h3>No published disadvantages</h3><p>Reviewed sources and their evidence will appear here after editorial review.</p></div></div>}
    </section>
    <section className="finding-section" id="advantages"><div className="section-heading"><div><p className="section-kicker">REVIEWER REPORTED</p><h2><ThumbsUp size={20} /> Advantages</h2></div></div>
      {pros.length ? <div className="finding-grid">{pros.map((finding) => <article className="finding-card advantage-card" key={finding.id}><div className="issue-card-meta">{finding.category.replaceAll("_", " ")}</div><h3>{finding.title}</h3><p>{finding.summary}</p><div className="evidence-meta"><span>{Math.round(finding.confidence * 100)}% evidence confidence</span><span>1 supporting review</span></div><p className="finding-attribution">{finding.isAiGenerated ? "AI-assisted summary · human reviewed" : "Reviewer finding"}{finding.reviewerName ? ` · ${finding.reviewerName}` : ""}</p><a href={finding.sourceUrl} target="_blank" rel="noreferrer">{finding.source.title} <ArrowUpRight size={14} /></a></article>)}</div> : <div className="empty-panel"><ThumbsUp size={20} /><div><h3>No published advantages</h3><p>Only claims supported by reviewed sources will be shown here.</p></div></div>}
    </section>
    <section className="review-summaries" id="reviews"><div className="section-heading"><div><p className="section-kicker">SOURCE BY SOURCE</p><h2>Review summaries</h2></div></div><p className="summary-disclaimer">Summaries remain linked to individual reviewers. They do not imply an overall consensus.</p>{reviewSummaries.length ? reviewSummaries.map((analysis) => <article key={analysis.id}><p className="summary-byline">{analysis.source.reviewer?.name ?? analysis.source.type} · <a href={analysis.source.url} target="_blank" rel="noreferrer">{analysis.source.title} <ArrowUpRight size={14} /></a></p><p>{analysis.summary}</p></article>) : <div className="empty-panel"><ArrowUpRight size={18} /><div><h3>No reviewed sources yet</h3><p>Source specific summaries will be published here after human review.</p></div></div>}</section>
    {product.specs.length > 0 && <section className="specs-section" id="specifications"><div className="section-heading"><div><p className="section-kicker">MANUFACTURER DATA</p><h2>Technical specifications</h2></div></div><dl>{product.specs.map((spec) => <div key={spec.key}><dt>{spec.key}</dt><dd>{spec.value}{spec.unit ? ` ${spec.unit}` : ""}{spec.verified ? <span>Verified</span> : <span>Unverified</span>}</dd></div>)}</dl></section>}
    <section className="source-list" id="sources"><div className="section-heading"><div><p className="section-kicker">TRACEABILITY</p><h2>Sources</h2></div></div>{product.sources.length ? product.sources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer"><span>{source.type}</span>{source.title}<ArrowUpRight size={14} /></a>) : <div className="empty-panel"><ArrowUpRight size={18} /><div><h3>No review sources published</h3><p>Source records are published after permission and editorial checks.</p></div></div>}</section>
    <p className="catalogue-note">AI-assisted findings and summaries stay unpublished until human review. Every published point links to its original source.</p>
  </main>;
}
