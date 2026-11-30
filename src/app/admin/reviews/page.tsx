import type { Metadata } from "next";
import { ReviewWorkbench } from "@/components/review-workbench";
import { getIngestionProducts } from "@/lib/review-ingestion";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Review workbench", robots: { index: false, follow: false } };

export default async function ReviewWorkbenchPage() {
  const products = await getIngestionProducts();
  return <main className="admin-page">
    <header className="admin-heading"><p className="eyebrow"><span className="eyebrow-dot" /> PRIVATE REVIEW WORKFLOW</p><h1>Review workbench</h1><p>Find review links, analyze text you are authorized to process, and approve source-backed pros and cons before they appear on product pages.</p></header>
    <ReviewWorkbench products={products} />
  </main>;
}
