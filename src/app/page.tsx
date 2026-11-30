import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, CircleHelp, ShieldCheck, Youtube, Newspaper, ThumbsUp, ThumbsDown, Search } from "lucide-react";
import { getCatalogueCategories } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const categories = await getCatalogueCategories();
  return (
    <main>
      <section className="hero" id="search">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow"><span className="eyebrow-dot" /> INDEPENDENT PRODUCT INTELLIGENCE</p>
          <h1>Know what’s wrong<br />before you <span>buy.</span></h1>
          <p className="hero-copy">The issues reviewers keep finding, brought together in one clear place. Less research. Fewer surprises.</p>
          <form className="search-shell home-search" action="/products" role="search">
            <Search size={19} /><label className="sr-only" htmlFor="home-product-search">Search products</label>
            <input id="home-product-search" name="q" type="search" placeholder="Search a product or brand" maxLength={100} />
            <button type="submit" aria-label="Search catalogue">Search</button>
          </form>
          <p className="trust-note"><ShieldCheck size={15} /> Every verdict backed by traceable sources.</p>
          <a className="scroll-cue" href="#method"><span>How it works</span><ArrowDown size={15} /></a>
        </div>
        <div className="hero-aside"><span className="aside-label">THE TECHVERDICT PROMISE</span><span className="aside-rule" /><p>Good reviews tell you what shines.<br /><strong>We surface what could disappoint.</strong></p><span className="aside-foot">BUILT FOR BETTER DECISIONS · 01/03</span></div>
      </section>

      <section className="intro-band" id="method">
        <div className="section-kicker"><span>01</span><span>WHY TECHVERDICT</span></div>
        <div className="intro-copy"><h2>One clear picture.<br /><em>Every source in view.</em></h2><p>We organise independent reviews around the issues that matter over time: heat, battery, reliability, software, and the small frustrations that rarely fit in a headline.</p><Link className="text-link" href="#reviews">See how review analysis works <ArrowUpRight size={16} /></Link></div>
        <div className="method-card"><div className="card-topline"><span>THE APPROACH</span><span>01 — 03</span></div><div className="method-step"><span className="step-num">01</span><div><strong>Collect with care</strong><p>Only sources we’re permitted to process.</p></div><Check size={17} /></div><div className="method-step"><span className="step-num">02</span><div><strong>Keep evidence attached</strong><p>Each finding points back to its source.</p></div><Check size={17} /></div><div className="method-step"><span className="step-num">03</span><div><strong>Show uncertainty</strong><p>Limited evidence stays clearly labelled.</p></div><CircleHelp size={17} /></div><div className="method-bottom">NO HYPE. JUST BETTER CONTEXT.</div></div>
      </section>

      <section className="reviews-section" id="reviews">
        <div className="section-kicker"><span>02</span><span>FROM INDEPENDENT REVIEWS</span></div>
        <div className="reviews-heading"><div><h2>Pros and cons,<br /><em>with receipts.</em></h2><p>We’re building a source-first review pipeline for YouTube reviewers and specialist websites.</p></div><span className="review-status">INGESTION FOUNDATION IN PROGRESS</span></div>
        <div className="review-flow">
          <article><div className="review-icon"><Youtube size={19} /></div><span className="flow-number">01 / DISCOVER</span><h3>Find independent reviews</h3><p>Use YouTube’s official metadata API and approved publisher feeds to discover reviews and link to the original work.</p></article>
          <article><div className="review-icon"><Newspaper size={19} /></div><span className="flow-number">02 / PROCESS WITH PERMISSION</span><h3>Respect source terms</h3><p>Only summarize text supplied under terms that permit processing. No scraping paywalls or extracting YouTube transcripts without authorization.</p></article>
          <article><div className="review-icon"><ThumbsUp size={19} /><ThumbsDown size={19} /></div><span className="flow-number">03 / REVIEW THE FINDINGS</span><h3>Balance pros and cons</h3><p>AI drafts stay unpublished until checked. Each point keeps its reviewer, source link and evidence context attached.</p></article>
        </div>
        <p className="review-disclaimer">There are no reviewer opinions or AI-generated product claims published yet. This section describes the pipeline being built.</p>
      </section>

      <section className="categories-section" id="categories">
        <div className="section-heading"><div><div className="section-kicker"><span>03</span><span>START WITH WHAT YOU NEED</span></div><h2>Browse by category</h2></div><Link className="coming-label category-all-link" href="/products">VIEW CATALOGUE <ArrowUpRight size={13} /></Link></div>
        <div className="category-grid">{categories.length ? categories.map((category, i) => <Link className="category-tile" key={category.slug} href={`/products?category=${category.slug}`}><span className="category-index">{String(i + 1).padStart(2, "0")}</span><span>{category.name}</span><ArrowUpRight size={15} /></Link>) : <p className="category-empty">No published products yet. The catalogue will appear here as products are added.</p>}</div>
      </section>

      <section className="closing-cta" id="compare"><span className="closing-index">04 / NEXT UP</span><div><h2>Make your next<br />purchase <em>with clarity.</em></h2><p>We’re building a calmer way to research tech — focused on what could go wrong, with the receipts to back it up.</p><a className="cta-button" href="#reviews">How reviews are analysed <ArrowDown size={16} /></a></div><div className="cta-foot"><span>TECHVERDICT / 2026</span><span>BUILT AROUND EVIDENCE</span></div></section>
    </main>
  );
}
