"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { z } from "zod";

const findingSchema = z.object({ id: z.string(), type: z.enum(["ADVANTAGE", "DISADVANTAGE", "OBSERVATION", "RECOMMENDATION"]), category: z.string(), title: z.string(), summary: z.string(), confidence: z.number(), reviewerName: z.string().nullable() });
const queueSchema = z.object({ sources: z.array(z.object({
  id: z.string(), title: z.string(), url: z.string().url(), type: z.string(), publishedAt: z.string().nullable(), permissionNote: z.string().nullable(),
  product: z.object({ name: z.string(), slug: z.string() }),
  analyses: z.array(z.object({ id: z.string(), summary: z.string(), createdAt: z.string() })),
  findings: z.array(findingSchema),
})) });
const responseSchema = z.object({ sources: z.unknown().optional(), status: z.string().optional(), error: z.string().optional() });

type QueueSource = z.infer<typeof queueSchema>["sources"][number];
type ProductOption = { name: string; slug: string };

async function parseResponse(response: Response) {
  const raw: unknown = await response.json().catch(() => null);
  const parsed = responseSchema.safeParse(raw);
  if (!parsed.success) throw new Error("The server returned an unexpected response.");
  if (!response.ok) throw new Error(parsed.data.error ?? "The request failed.");
  return parsed.data;
}

export function ReviewWorkbench({ products }: { products: ProductOption[] }) {
  const [token, setToken] = useState("");
  const [productSlug, setProductSlug] = useState(products[0]?.slug ?? "");
  const [query, setQuery] = useState("");
  const [feedUrl, setFeedUrl] = useState("");
  const [queue, setQueue] = useState<QueueSource[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function callApi(body?: Record<string, string>) {
    if (!token.trim()) throw new Error("Enter the ingestion token from your server environment first.");
    const response = await fetch("/api/admin/reviews/ingest", {
      method: body ? "POST" : "GET",
      headers: { "x-ingestion-token": token.trim(), ...(body ? { "content-type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: "no-store",
    });
    return parseResponse(response);
  }

  async function loadQueue() {
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await callApi();
      const parsedQueue = queueSchema.safeParse({ sources: result.sources });
      if (!parsedQueue.success) throw new Error("The review queue response was invalid.");
      setQueue(parsedQueue.data.sources);
      setMessage(`Loaded ${parsedQueue.data.sources.length} review${parsedQueue.data.sources.length === 1 ? "" : "s"} awaiting approval.`);
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load the queue."); }
    finally { setBusy(false); }
  }

  async function runAction(action: string, extra: Record<string, string>) {
    setBusy(true); setError(""); setMessage("");
    try {
      await callApi({ action, ...extra });
      setMessage(action === "discover-youtube" || action === "discover-rss" ? "Source metadata imported. Load the queue to continue." : action === "summarize" ? "AI draft created. Review every claim before approval." : action === "publish" ? "Reviewed findings published on the product page." : "Draft findings rejected and removed.");
      if (["summarize", "publish", "reject"].includes(action)) await loadQueue();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The action failed."); }
    finally { setBusy(false); }
  }

  function submitAction(event: FormEvent<HTMLFormElement>, action: string, extra: Record<string, string>) {
    event.preventDefault();
    void runAction(action, extra);
  }

  return <div className="review-workbench">
    <section className="admin-panel token-panel"><div><ShieldCheck size={18} /><div><h2>Operator access</h2><p>Token stays in this tab only and is sent to the server for each protected action.</p></div></div><label htmlFor="ingestion-token">Ingestion admin token</label><input id="ingestion-token" type="password" autoComplete="off" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Paste INGESTION_ADMIN_TOKEN" /></section>

    <section className="admin-panel"><h2>Discover review sources</h2><p className="admin-copy">Search metadata through the YouTube Data API or import metadata from an approved RSS feed. The app does not crawl article pages or download video transcripts.</p>
      <form className="admin-form" onSubmit={(event) => submitAction(event, "discover-youtube", { productSlug, query })}>
        <h3>YouTube search</h3><label htmlFor="review-product-youtube">Laptop</label><select id="review-product-youtube" value={productSlug} onChange={(event) => setProductSlug(event.target.value)}>{products.map((product) => <option key={product.slug} value={product.slug}>{product.name}</option>)}</select><label htmlFor="youtube-query">Search terms</label><input id="youtube-query" value={query} onChange={(event) => setQuery(event.target.value)} minLength={2} maxLength={120} required placeholder="Laptop model review" /><button disabled={busy || products.length === 0}>Find videos</button>
      </form>
      <form className="admin-form" onSubmit={(event) => submitAction(event, "discover-rss", { productSlug, feedUrl })}>
        <h3>Approved RSS feed</h3><label htmlFor="review-product-rss">Laptop</label><select id="review-product-rss" value={productSlug} onChange={(event) => setProductSlug(event.target.value)}>{products.map((product) => <option key={product.slug} value={product.slug}>{product.name}</option>)}</select><label htmlFor="rss-url">HTTPS feed URL</label><input id="rss-url" type="url" value={feedUrl} onChange={(event) => setFeedUrl(event.target.value)} required placeholder="https://publisher.example/reviews/feed" /><small>The feed hostname must be configured in RSS_ALLOWED_HOSTS.</small><button disabled={busy || products.length === 0}>Import feed metadata</button>
      </form>
    </section>

    <section className="admin-panel queue-panel"><div className="queue-heading"><div><h2>Approval queue</h2><p className="admin-copy">AI-generated findings remain private until an operator checks the source, confirms each claim, then approves them.</p></div><button className="secondary-button" onClick={loadQueue} disabled={busy}><RefreshCw size={14} /> Load queue</button></div>
      {message && <p className="admin-message" role="status">{message}</p>}{error && <p className="admin-error" role="alert">{error}</p>}
      {busy && <p className="admin-copy"><LoaderCircle className="spinner" size={14} /> Working…</p>}
      {queue.length === 0 ? <p className="empty-queue">Enter the operator token, then load the queue. New source text must be authorized for processing.</p> : <div className="queue-list">{queue.map((source) => <ReviewSourceCard key={source.id} source={source} busy={busy} onAction={runAction} />)}</div>}
    </section>
  </div>;
}

function ReviewSourceCard({ source, busy, onAction }: { source: QueueSource; busy: boolean; onAction: (action: string, extra: Record<string, string>) => Promise<void> }) {
  const [authorizedText, setAuthorizedText] = useState("");
  const [permissionNote, setPermissionNote] = useState("");
  const analysis = source.analyses[0];
  return <article className="queue-source">
    <p className="queue-product">{source.product.name} · {source.type}</p><h3>{source.title}</h3><a href={source.url} target="_blank" rel="noreferrer">Open original review <ArrowUpRight size={13} /></a>
    {source.permissionNote && <p className="permission-note">Recorded source permission: {source.permissionNote}</p>}
    {analysis ? <><div className="draft-summary"><strong>AI summary · requires human review</strong><p>{analysis.summary}</p></div><div className="draft-findings">{source.findings.map((finding) => <article key={finding.id}><span>{finding.type === "ADVANTAGE" ? "Pro" : finding.type === "DISADVANTAGE" ? "Con" : finding.type}</span><strong>{finding.title}</strong><p>{finding.summary}</p><small>{finding.category.replaceAll("_", " ")} · source confidence {Math.round(finding.confidence * 100)}%</small></article>)}</div>
      <div className="queue-actions"><button type="button" disabled={busy} onClick={() => void onAction("publish", { sourceId: source.id })}>Approve and publish</button><button type="button" className="reject-button" disabled={busy} onClick={() => void onAction("reject", { sourceId: source.id })}>Reject draft</button></div></> : <form className="authorized-text-form" onSubmit={(event) => { event.preventDefault(); void onAction("summarize", { sourceId: source.id, authorizedText, permissionNote }); }}>
      <label htmlFor={`authorized-text-${source.id}`}>Review text you are authorized to process</label><textarea id={`authorized-text-${source.id}`} value={authorizedText} onChange={(event) => setAuthorizedText(event.target.value)} minLength={100} maxLength={30000} required rows={6} placeholder="Paste an authorized transcript, excerpt, or review text here. The raw text is sent for analysis and is not stored by TechVerdict." />
      <label htmlFor={`permission-note-${source.id}`}>Permission or terms note</label><input id={`permission-note-${source.id}`} value={permissionNote} onChange={(event) => setPermissionNote(event.target.value)} minLength={10} maxLength={500} required placeholder="For example: source license permits this processing" /><button disabled={busy}>Generate private AI draft</button>
    </form>}
  </article>;
}
