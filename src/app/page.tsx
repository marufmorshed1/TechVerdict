import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, CircleHelp, ShieldCheck, Youtube, Newspaper, ThumbsUp, ThumbsDown, Search, TriangleAlert, Sparkles, Scale, Laptop, Monitor, CircuitBoard, Cpu, Smartphone, Tablet, Keyboard, Mouse, Headphones, AudioLines, Watch, HardDrive, Gamepad2, Router, Box } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getCatalogueCategories, getPopularProducts, getPublishedIssueTrends, getRecentCatalogueProducts } from "@/lib/catalogue";
import Image from "next/image";

export const dynamic = "force-dynamic";

const categoryIcons: Record<string, LucideIcon> = {
  "laptops": Laptop,
  "desktop-computers": Monitor,
  "graphics-cards": CircuitBoard,
  "processors": Cpu,
  "motherboards": CircuitBoard,
  "monitors": Monitor,
  "smartphones": Smartphone,
  "tablets": Tablet,
  "keyboards": Keyboard,
  "mice": Mouse,
  "headphones": Headphones,
  "earbuds": AudioLines,
  "smartwatches": Watch,
  "storage-devices": HardDrive,
  "gaming-consoles": Gamepad2,
  "networking-devices": Router,
  "other-technology-accessories": Box,
};

export default async function HomePage() {
  const [categories, products, popularProducts, issueTrends] = await Promise.all([getCatalogueCategories(), getRecentCatalogueProducts(), getPopularProducts(), getPublishedIssueTrends()]);
  return (
    <main>
      <section className="hero" id="search">
        <div className="hero-inner">
          <div className="hero-content">
            <p className="eyebrow"><span className="eyebrow-dot" /> INDEPENDENT PRODUCT INTELLIGENCE</p>
            <h1>Know what’s wrong<br />before you buy.</h1>
            <p className="hero-copy">A clearer view of the pros, cons and issues reviewers report — with the source evidence close by.</p>
            <form className="search-shell home-search" action="/products" role="search">
              <Search size={19} aria-hidden="true" /><label className="sr-only" htmlFor="home-product-search">Search products</label>
              <input id="home-product-search" name="q" type="search" placeholder="Search a product, brand or model" maxLength={100} />
              <button type="submit" aria-label="Search catalogue">Search</button>
            </form>
            <p className="trust-note"><ShieldCheck size={16} /> Every published finding links to its source.</p>
          </div>
          <aside className="hero-aside" aria-label="Laptop and desktop hardware preview">
            <div className="hero-device-scene" aria-hidden="true">
              <span className="hero-orbit hero-orbit-one" /><span className="hero-orbit hero-orbit-two" />
              <span className="hero-float-chip hero-chip-cpu"><Cpu size={14} /><b>CPU</b></span><span className="hero-float-chip hero-chip-gpu"><CircuitBoard size={14} /><b>GPU</b></span>
              <div className="hero-desktop-tower"><div className="hero-tower-face"><span className="hero-tower-status" /><span className="hero-tower-fan"><i /></span><span className="hero-tower-fan"><i /></span><span className="hero-tower-slot" /></div></div>
              <div className="hero-device-float">
                <div className="hero-device-screen"><div className="hero-screen-top"><span>LAPTOP / PC RANGE</span><i /></div><div className="hero-screen-art"><Laptop className="hero-screen-laptop" size={52} strokeWidth={1.3} /><div className="hero-screen-parts"><span><Cpu size={15} /></span><span><CircuitBoard size={15} /></span></div></div><div className="hero-screen-tags"><span>NOTEBOOKS</span><span>PC COMPONENTS</span></div></div>
                <div className="hero-device-hinge" /><div className="hero-device-base"><span className="hero-device-trackpad" /></div>
              </div>
            </div>
            <div className="hero-aside-copy"><span className="aside-label">EVIDENCE FIRST</span><span className="aside-rule" /><p>What reviewers found.<br /><strong>What you should know.</strong></p><span className="aside-foot">NO HYPE · TRACEABLE SOURCES</span></div>
          </aside>
        </div>
      </section>

      <section className="home-section product-highlights" aria-labelledby="recent-products-heading">
        <div className="section-heading"><div><p className="section-kicker">PRODUCT CATALOGUE</p><h2 id="recent-products-heading">Recently analysed products</h2></div><Link className="text-link" href="/products">Browse all <ArrowUpRight size={15} /></Link></div>
        {products.length ? <div className="product-grid">{products.map((product) => <article className="product-card" key={product.id}>
          <Link className="product-card-main" href={`/products/${product.slug}`}>
            <div className="product-card-image">{product.images[0] ? <Image src={product.images[0].url} alt={product.images[0].alt ?? product.name} width={720} height={450} unoptimized /> : <div className="image-placeholder"><Sparkles size={22} /><span>Product photo unavailable</span></div>}</div>
            <div className="product-card-content"><p className="product-category">{product.brand.name} / {product.category.name}</p><h3>{product.name}</h3><p className="product-brand">{product.modelNumber ?? "Model details vary by configuration"}</p></div>
          </Link>
          <div className="product-card-meta"><span>{product._count.sources} published review sources</span>{product.isDemonstration && <span className="demo-tag">Demo record</span>}</div>
          {product.findings.length > 0 ? <ul className="product-disadvantages">{product.findings.slice(0, 3).map((finding) => <li key={finding.id}><TriangleAlert size={14} />{finding.title}</li>)}</ul> : <p className="product-no-findings">No published disadvantages yet.</p>}
        </article>)}</div> : <div className="empty-panel"><Sparkles size={20} /><div><h3>Product intelligence is being assembled</h3><p>Published review sources and findings will appear here after editorial review.</p></div><Link href="/products">Browse the catalogue</Link></div>}
      </section>

      <section className="home-section popular-products-section" aria-labelledby="popular-products-heading">
        <div className="section-heading"><div><p className="section-kicker">REVIEW COVERAGE</p><h2 id="popular-products-heading">Most reviewed products</h2></div><span className="section-status">RANKED BY PUBLISHED SOURCES</span></div>
        {popularProducts.length ? <div className="popular-product-list">{popularProducts.map((product) => { const rating = product.ratings.length ? product.ratings.reduce((sum, item) => sum + item.overall, 0) / product.ratings.length : null; return <article key={product.id}><Link href={`/products/${product.slug}`}><span className="popular-product-category">{product.brand.name} · {product.category.name}</span><h3>{product.name}</h3><span className="popular-product-meta">{product._count.sources} published review sources{rating === null ? " · No community rating" : ` · ${rating.toFixed(1)} / 5 community rating`}</span></Link>{product.isDemonstration && <span className="demo-tag">Demo record</span>}</article>; })}</div> : <div className="empty-panel"><Sparkles size={20} /><div><h3>Review coverage is still growing</h3><p>Products will rank here when permitted review sources have been published.</p></div></div>}
      </section>

      <section className="intro-band" id="method">
        <div className="intro-copy"><p className="section-kicker">OUR METHOD</p><h2>One clear picture.<br /><em>Every source in view.</em></h2><p>Independent reviews are organised around the issues that matter over time: heat, battery, reliability, software and the small frustrations that rarely fit in a headline.</p><Link className="text-link" href="#reviews">See how review analysis works <ArrowUpRight size={16} /></Link></div>
        <div className="method-card"><div className="card-topline"><span>THE APPROACH</span><span>3 STEPS</span></div><div className="method-step"><span className="step-num">01</span><div><strong>Collect with care</strong><p>Only sources we’re permitted to process.</p></div><Check size={17} /></div><div className="method-step"><span className="step-num">02</span><div><strong>Keep evidence attached</strong><p>Each finding points back to its source.</p></div><Check size={17} /></div><div className="method-step"><span className="step-num">03</span><div><strong>Show uncertainty</strong><p>Limited evidence stays clearly labelled.</p></div><CircleHelp size={17} /></div><div className="method-bottom">NO HYPE. JUST BETTER CONTEXT.</div></div>
      </section>

      <section className="home-section intelligence-overview" aria-labelledby="issues-heading">
        <div className="section-heading"><div><p className="section-kicker">REVIEW INTELLIGENCE</p><h2 id="issues-heading">What reviewers keep finding</h2></div><span className="section-status">PUBLISHED EVIDENCE ONLY</span></div>
        {issueTrends.length ? <div className="issue-trend-grid">{issueTrends.map((issue) => <article className={`issue-trend-card severity-${issue.severity.toLowerCase()}`} key={issue.id}><p className="section-kicker">{issue.product.name} · {issue.severity.toLowerCase()} severity</p><h3><Link href={`/products/${issue.product.slug}#reviewer-consensus`}>{issue.title}</Link></h3><p>{issue.summary}</p><div className="issue-trend-meta"><strong>{issue.sourceCount} of {issue.product._count.sources} sources</strong><span>{issue.mentionShare === null ? "Share unavailable" : `${Math.round(issue.mentionShare * 100)}% mention share`}</span></div>{issue.mentionShare !== null && <progress value={issue.mentionShare} max={1} aria-label={`${Math.round(issue.mentionShare * 100)} percent reviewer mention share`} />}<p className="issue-trend-note">Reviewer mention share is not a product failure rate.</p></article>)}</div> : <div className="empty-panel"><TriangleAlert size={20} /><div><h3>No issue trends published yet</h3><p>Issue frequency will appear when published findings support it. Mention counts describe reviewer reports, not product failure rates.</p></div><Link href="/#reviews">How evidence is reviewed</Link></div>}
      </section>

      <section className="reviews-section" id="reviews">
        <div className="section-kicker">FROM INDEPENDENT REVIEWS</div>
        <div className="reviews-heading"><div><h2>Pros and cons,<br /><em>with receipts.</em></h2><p>We’re building a source-first review pipeline for YouTube reviewers and specialist websites.</p></div><span className="review-status">INGESTION FOUNDATION IN PROGRESS</span></div>
        <div className="review-flow">
          <article><div className="review-icon"><Youtube size={19} /></div><span className="flow-number">01 / DISCOVER</span><h3>Find independent reviews</h3><p>Use YouTube’s official metadata API and approved publisher feeds to discover reviews and link to the original work.</p></article>
          <article><div className="review-icon"><Newspaper size={19} /></div><span className="flow-number">02 / PROCESS WITH PERMISSION</span><h3>Respect source terms</h3><p>Only summarize text supplied under terms that permit processing. No scraping paywalls or extracting YouTube transcripts without authorization.</p></article>
          <article><div className="review-icon"><ThumbsUp size={19} /><ThumbsDown size={19} /></div><span className="flow-number">03 / REVIEW THE FINDINGS</span><h3>Balance pros and cons</h3><p>AI drafts stay unpublished until checked. Each point keeps its reviewer, source link and evidence context attached.</p></article>
        </div>
        <p className="review-disclaimer">There are no reviewer opinions or AI-generated product claims published yet. This section describes the pipeline being built.</p>
      </section>

      <section className="categories-section" id="categories">
        <div className="section-heading"><div><p className="section-kicker">START WITH WHAT YOU NEED</p><h2>Browse by category</h2></div><Link className="coming-label category-all-link" href="/products">VIEW CATALOGUE <ArrowUpRight size={13} /></Link></div>
        <div className="category-grid">{categories.length ? categories.map((category, i) => { const CategoryIcon = categoryIcons[category.slug] ?? Box; return <Link className="category-tile" key={category.slug} href={`/products?category=${category.slug}`}><span className="category-icon" aria-hidden="true"><span className="category-icon-glyph"><CategoryIcon size={23} strokeWidth={1.7} /></span></span><span className="category-index">{String(i + 1).padStart(2, "0")}</span><span className="category-name">{category.name}</span><ArrowUpRight className="category-arrow" size={15} /></Link>; }) : <p className="category-empty">No published products yet. The catalogue will appear here as products are added.</p>}</div>
      </section>

      <section className="home-section comparison-overview" aria-labelledby="comparisons-heading">
        <div className="section-heading"><div><p className="section-kicker">SIDE BY SIDE</p><h2 id="comparisons-heading">Popular comparisons</h2></div><Link className="text-link" href="/compare">Open compare <ArrowUpRight size={15} /></Link></div>
        <div className="empty-panel"><Scale size={20} /><div><h3>No comparisons saved</h3><p>Add products to a comparison to see specifications and reviewed findings together.</p></div><Link href="/products">Choose products</Link></div>
      </section>

      <section className="closing-cta" id="compare"><span className="closing-index">04 / NEXT UP</span><div><h2>Make your next<br />purchase <em>with clarity.</em></h2><p>We’re building a calmer way to research tech — focused on what could go wrong, with the receipts to back it up.</p><a className="cta-button" href="#reviews">How reviews are analysed <ArrowDown size={16} /></a></div><div className="cta-foot"><span>TECHVERDICT / 2026</span><span>BUILT AROUND EVIDENCE</span></div></section>
    </main>
  );
}
