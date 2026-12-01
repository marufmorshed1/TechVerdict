import Link from "next/link";
import { Bookmark, Scale } from "lucide-react";
import { CommandSearch } from "@/components/command-search";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand-lockup" href="/" aria-label="TechVerdict home">
          <span className="brand-mark">T<span>V</span></span>
          <span>tech<span className="brand-light">verdict</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/products">Catalogue</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/#reviews">Review intelligence</Link>
        </nav>
        <div className="header-actions">
          <CommandSearch />
          <Link className="header-action" href="/bookmarks"><Bookmark size={16} /> <span>Saved</span></Link>
          <Link className="header-action" href="/compare"><Scale size={16} /> <span>Compare</span></Link>
        </div>
      </div>
    </header>
  );
}
