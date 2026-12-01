import type { Metadata } from "next";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import { catalogueSearchSchema, getCatalogueCategories, searchCatalogue } from "@/lib/catalogue";
import { ProductActions } from "@/components/product-actions";
import Image from "next/image";

export const metadata: Metadata = { title: "Search products" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const raw = catalogueSearchSchema.safeParse({ q: typeof params.q === "string" ? params.q : "", category: typeof params.category === "string" ? params.category : undefined });
  const filters = raw.success ? raw.data : { q: "", category: undefined };
  const [products, categories] = await Promise.all([searchCatalogue(filters), getCatalogueCategories()]);

  return (
    <main className="catalogue-page">
      <div className="catalogue-top"><p className="eyebrow">TECHVERDICT CATALOGUE</p><h1>Product catalogue</h1><p>Search by product, brand or model. Product pages show published, evidence-linked findings only.</p></div>
      {products.some((product) => product.isLocalFallback) && <p className="database-fallback-notice">The catalogue database is offline. You’re seeing a local demonstration record so you can preview the search and product pages.</p>}
      <form action="/products" className="catalogue-search" role="search">
        <label htmlFor="catalogue-q">Search products</label>
        <div className="catalogue-search-row"><div className="catalogue-input"><Search size={18} /><input id="catalogue-q" name="q" type="search" defaultValue={filters.q} placeholder="Try a product, brand or model" maxLength={100} /></div>
          <label className="category-select-label" htmlFor="catalogue-category">Category</label><select id="catalogue-category" name="category" defaultValue={filters.category ?? ""}><option value="">All categories</option>{categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select><button type="submit">Search</button></div>
      </form>
      <div className="catalogue-results-heading"><h2>{filters.q ? `Results for “${filters.q}”` : filters.category ? "Products in this category" : "Available products"}</h2><span>{products.length} {products.length === 1 ? "product" : "products"}</span></div>
      {products.length ? <div className="product-grid">{products.map((product) => <article className="product-card" key={product.id}>
        <Link className="product-card-main" href={`/products/${product.slug}`}>
          <div className="product-card-image">{product.images[0] ? <Image src={product.images[0].url} alt={product.images[0].alt ?? product.name} width={720} height={450} unoptimized /> : <div className="image-placeholder"><Search size={20} /><span>Photo not available</span></div>}</div>
          <div className="product-card-content"><div className="product-card-top"><span className="product-category">{product.brand.name} / {product.category.name}</span><ArrowUpRight size={16} /></div><h3>{product.name}</h3><p className="product-brand">{product.modelNumber ?? "Model details vary by configuration"}</p>{product.description && <p className="product-description">{product.description}</p>}</div>
        </Link>
        <div className="product-card-bottom">{product.isDemonstration && <span className="demo-tag">Demo record</span>}<span>{product._count.sources} review sources · {product._count.findings} published findings</span></div>
        <ProductActions slug={product.slug} />
      </article>)}</div> : <div className="catalogue-empty"><Search size={21} /><h3>No products match yet</h3><p>Try another name or category. New products appear here once they’re added to the catalogue.</p><Link href="/products">Clear filters <ArrowUpRight size={14} /></Link></div>}
      <p className="catalogue-note">Search includes published catalogue records only. Demonstration entries are labeled and contain no fabricated reviewer opinions.</p>
    </main>
  );
}
