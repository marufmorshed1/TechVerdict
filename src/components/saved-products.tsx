"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Bookmark, Search } from "lucide-react";
import Image from "next/image";
import { ProductActions } from "@/components/product-actions";

const savedProductSchema = z.object({
  id: z.string(), name: z.string(), slug: z.string(), modelNumber: z.string().nullable(), isDemonstration: z.boolean(),
  brand: z.object({ name: z.string() }), category: z.object({ name: z.string() }),
  images: z.array(z.object({ id: z.string(), url: z.string().url(), alt: z.string().nullable() })),
  specs: z.array(z.object({ key: z.string(), value: z.string(), unit: z.string().nullable() })),
  findings: z.array(z.object({ id: z.string(), type: z.enum(["ADVANTAGE", "DISADVANTAGE"]), title: z.string(), confidence: z.number() })),
});
const responseSchema = z.object({ products: z.array(savedProductSchema) });

export function SavedProducts() {
  const [products, setProducts] = useState<z.infer<typeof savedProductSchema>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      try {
        const raw: unknown = JSON.parse(localStorage.getItem("techverdict.saved-products") ?? "[]");
        const slugs = z.array(z.string()).max(50).catch([]).parse(raw);
        if (!slugs.length) { setProducts([]); setLoading(false); return; }
        void fetch(`/api/catalogue/products?slugs=${encodeURIComponent(slugs.join(","))}`)
          .then((result) => result.json() as Promise<unknown>)
          .then((payload) => {
            const parsed = responseSchema.safeParse(payload);
            if (active) setProducts(parsed.success ? parsed.data.products : []);
          })
          .catch(() => { if (active) setProducts([]); })
          .finally(() => { if (active) setLoading(false); });
      } catch {
        if (active) { setProducts([]); setLoading(false); }
      }
    }, 0);
    return () => { active = false; window.clearTimeout(timeout); };
  }, []);

  return loading ? <p className="catalogue-note">Loading saved products…</p> : products.length ? <div className="product-grid">{products.map((product) => <article className="product-card" key={product.id}>
    <Link className="product-card-main" href={`/products/${product.slug}`}><div className="product-card-image">{product.images[0] ? <Image src={product.images[0].url} alt={product.images[0].alt ?? product.name} width={720} height={450} unoptimized /> : <div className="image-placeholder"><Search size={20} /><span>Product image unavailable</span></div>}</div><div className="product-card-content"><p className="product-category">{product.brand.name} / {product.category.name}</p><h3>{product.name}</h3><p className="product-brand">{product.modelNumber ?? "Model details vary"}</p></div></Link>
    <div className="product-card-meta">{product.isDemonstration && <span className="demo-tag">Demo record</span>}<ProductActions slug={product.slug} /></div>
  </article>)}</div> : <div className="empty-panel"><Bookmark size={20} /><div><h2>No saved products yet</h2><p>Save products from the catalogue to keep a shortlist in this browser.</p></div><Link href="/products">Browse catalogue</Link></div>;
}
