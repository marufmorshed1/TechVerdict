import Link from "next/link";
import { Search, Scale } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand-lockup" href="/" aria-label="TechVerdict home">
          <span className="brand-mark">T<span>V</span></span>
          <span>tech<span className="brand-light">verdict</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/#categories">Categories</Link>
          <Link href="/#method">Our method</Link>
          <Link href="/#reviews">Review intelligence</Link>
        </nav>
        <div className="header-actions">
          <Link className="icon-link" href="/products" aria-label="Search products"><Search size={18} /></Link>
          <Link className="compare-link" href="/#compare"><Scale size={16} /> Compare</Link>
        </div>
      </div>
    </header>
  );
}
