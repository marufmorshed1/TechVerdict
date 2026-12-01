import type { Metadata } from "next";
import { SavedProducts } from "@/components/saved-products";

export const metadata: Metadata = { title: "Saved products" };

export default function BookmarksPage() {
  return <main className="catalogue-page saved-page"><p className="eyebrow">YOUR SHORTLIST</p><h1>Saved products</h1><p className="page-intro">A private-to-this-browser list for products you want to revisit.</p><SavedProducts /></main>;
}
