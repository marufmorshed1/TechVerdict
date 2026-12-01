"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { z } from "zod";

const suggestionSchema = z.object({
  products: z.array(z.object({
    name: z.string(), slug: z.string(), modelNumber: z.string().nullable(),
    brand: z.object({ name: z.string() }), category: z.object({ name: z.string() }),
    isDemonstration: z.boolean(),
  })).max(24),
});

export function CommandSearch() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<z.infer<typeof suggestionSchema>["products"]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen(true);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
    if (isOpen) requestAnimationFrame(() => inputRef.current?.focus());
  }, [isOpen]);

  useEffect(() => {
    const normalized = query.trim();
    if (!isOpen || normalized.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/catalogue/search?q=${encodeURIComponent(normalized)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search unavailable");
        const parsed = suggestionSchema.safeParse(await response.json());
        setSuggestions(parsed.success ? parsed.data.products : []);
      } catch {
        if (!controller.signal.aborted) setSuggestions([]);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [isOpen, query]);

  return (
    <>
      <button className="search-trigger" type="button" onClick={() => setIsOpen(true)} aria-label="Search products (Control or Command K)">
        <Search size={16} aria-hidden="true" /><span>Search products...</span><kbd>⌘ K</kbd>
      </button>
      <dialog className="search-dialog" ref={dialogRef} onClose={() => setIsOpen(false)} onClick={(event) => { if (event.target === dialogRef.current) setIsOpen(false); }}>
        <div className="search-dialog-head"><Search size={18} aria-hidden="true" /><form action="/products" role="search"><label className="sr-only" htmlFor="command-search-input">Search the catalogue</label><input ref={inputRef} id="command-search-input" name="q" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Search products, brands, or models" maxLength={100} /></form><button type="button" className="icon-button" aria-label="Close search" onClick={() => setIsOpen(false)}><X size={17} /></button></div>
        {query.trim().length >= 2 && <div className="search-suggestions" aria-live="polite">{isLoading ? <p>Searching the catalogue…</p> : suggestions.length ? suggestions.slice(0, 8).map((product) => <Link key={product.slug} href={`/products/${product.slug}`} onClick={() => setIsOpen(false)}><span><strong>{product.name}</strong><small>{product.brand.name} · {product.category.name}{product.modelNumber ? ` · ${product.modelNumber}` : ""}</small></span>{product.isDemonstration && <em>Demo</em>}</Link>) : <p>No matching products found.</p>}</div>}
        <div className="search-dialog-hint">Press Enter to view all results</div>
      </dialog>
    </>
  );
}
