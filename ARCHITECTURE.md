# TechVerdict Architecture

## Product boundaries

TechVerdict separates four kinds of information: verified product specifications, independent reviewer findings, community opinions, and AI-generated conclusions. Every published conclusion must link to evidence and its original source. Demonstration records are marked and must never be presented as real reviewer opinions.

## Application architecture

- **Web and REST API:** Next.js App Router, React Server Components for read-heavy pages, route handlers under `src/app/api` for versionable REST resources, and Zod at request boundaries.
- **Domain layer:** `src/features/<area>` owns schemas, service functions, and UI for products, reviews, search, comparisons, and ingestion. Route handlers call services; database access does not live in UI components.
- **Data:** PostgreSQL through Prisma ORM 7 and its `@prisma/adapter-pg` driver adapter. Prisma schema is the source of truth for relational models. Add pgvector through a reviewed SQL migration when semantic search is implemented; Prisma 7 does not model the vector type as a native column.
- **Authentication:** Auth.js with Google OAuth and a Credentials provider for email/password. Passwords are stored as bcrypt hashes, never in clear text. Authorization uses `User.role` and server-side checks. Sessions use JWT because Auth.js Credentials requires JWT sessions; the adapter persists OAuth accounts and user records.
- **Background work:** Redis and BullMQ run ingestion and AI analysis outside web requests. `IngestionJob` provides durable status and audit information; workers are a separate deployable process.
- **External providers:** adapters isolate YouTube, RSS, publisher APIs and permitted transcript providers. Each adapter returns normalized metadata and an explicit permission/content-access result. The analysis layer only receives content the platform is allowed to process.
- **AI:** OpenAI calls are server-side. Treat source text as untrusted input, validate structured output with Zod, retain prompt/model versions and input hashes, and require review before publication. Keep evidence snippets short and source-linked; publish original summaries rather than source text.
- **Media and delivery:** Next Image for configured/approved image hosts; Vercel for the Next.js app, managed PostgreSQL (Neon or Supabase), managed Redis, and a separate worker host when needed. Docker Compose supports local PostgreSQL and Redis.

## Trust and aggregation rules

1. A source URL is unique; content hashes help detect duplicates when the same work is mirrored.
2. Product variants preserve model, configuration and region so issues do not bleed across generations.
3. `ExtractedFinding` is source-specific. `AggregatedIssue` groups findings and stores distinct evidence relations; source count is a count of independent sources, never a defect rate.
4. AI output starts unpublished and requires validation/moderation. Confidence is not a probability that a product is defective.
5. Specifications require a provenance URL and explicit verification flag. Unknown values remain unknown.
6. Deletion follows ownership semantics: dependent auth, review, finding and bookmark records cascade; brand/category records referenced by products are restricted from deletion; audit actors become null so the event remains.

## Current implementation

The current prototype has a searchable, categorized product catalogue, product detail pages, manufacturer-sourced demonstration specs, and a token-protected operator workbench for review-source metadata discovery and permission-gated analysis drafts. Public account login and registration are disabled. There are no seeded reviewer opinions, ratings, or AI findings; the operator must configure provider access, obtain permitted review text, and verify each draft before any finding can be published.

The catalogue seed contains 128 published laptop records and 26 other tech products. Configuration-dependent specs and demonstration status are stated on the records. Treat each linked source as the authority and recheck model/SKU applicability before a production recommendation.

![TechVerdict architecture overview](./docs/images/architecture.svg)

## Proposed folder structure

```text
src/
  app/                 App Router pages, layouts, and route handlers
    api/admin/reviews/  Token-protected review ingestion API
    admin/reviews/      Operator-only review workbench
  components/           Shared navigation, forms, and UI primitives
  features/             Planned domain modules as services are split out
  lib/                  Auth, Prisma, validation, security helpers
  generated/prisma/     Generated Prisma client (not committed)
prisma/
  migrations/           Versioned PostgreSQL migrations
  schema.prisma         Relational data model
  seed.ts               Explicitly marked demonstration data
workers/                 BullMQ worker entry points (Phase 4)
docs/                    Workflow guide and source SVG illustrations
```

## External API requirements and limitations

- **YouTube Data API v3:** requires a Google Cloud project and API key/OAuth configuration, quota management, and compliance with YouTube API Services Terms. Metadata/search can be imported through the official API. Do not assume a transcript endpoint exists; only process transcripts from a provider/source whose terms grant permission.
- **OpenAI API:** requires a server-side API key and usage budget. Model output is untrusted until it passes schema validation and evidence review. Cost and model availability can change; configure the model by environment variable.
- **RSS/publisher APIs:** use only feeds/APIs publishers authorize. Respect feed terms, robots directives, rate limits and content licenses. A URL alone is not permission to scrape article text.
- **Reddit/community content:** use only currently permitted APIs and their applicable terms. Avoid scraping private, restricted, or deleted material.
- **Redis/BullMQ:** Redis is needed for production background queues; local setup uses Docker Compose. Web requests should not depend on long-running LLM or transcript jobs.
- **PostgreSQL/pgvector:** all initial relational data works on PostgreSQL. Semantic embeddings are deferred; add the pgvector extension only where the chosen database host enables it and use SQL migrations/raw SQL for vector operations.

## Initial data model

`prisma/schema.prisma` defines Auth.js User/Account/Session/VerificationToken; extensible Brand/Category/Product/ProductVariant/Specification/ProductImage; Reviewer/ReviewSource/ReviewAnalysis/ExtractedFinding/FindingEvidence/AggregatedIssue; and community Review/Rating/HelpfulVote/Bookmark/Comparison/Report, plus IngestionJob and AuditLog. Unique constraints protect slugs, source URLs, one rating per user/product and one helpful vote per user/review. Indexes cover category catalogue filters, product findings, source status and moderation queues.

## Workflow diagrams

See [WORKFLOWS.md](./docs/WORKFLOWS.md) for local setup, review evidence handling, CI expectations, and the release sequence.
