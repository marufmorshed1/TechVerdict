# TechVerdict

![TechVerdict product intelligence preview](./docs/images/techverdict-cover.svg)

**TechVerdict helps people compare technology products using sourced specifications and review evidence.** The current showcase includes 128 published laptop records (123 expanded catalogue entries plus five curated examples) and 26 other products across CPUs, GPUs, desktops, phones, tablets, storage, displays, audio, wearables, gaming and networking.

> Most catalogue entries remain demonstrations because they describe product families or broad configuration ranges. Three curated laptop records (MacBook Air 13-inch M4, ROG Zephyrus G14 GA403UI-QS100X and ThinkPad X1 Carbon Gen 12 21KC00B1US) use manufacturer-sourced specifications tied to named configurations. No reviewer opinions or AI conclusions are fabricated in seed data. The included UI illustration is a design preview, not a captured application screenshot.

## What you can explore

- Search a product catalogue and filter by category.
- Open a product page to inspect specifications and source links.
- Review an operator workflow for YouTube/RSS metadata discovery and permission-gated, source-linked pros and cons.
- Inspect the architecture, ingestion, trust boundaries and planned product expansion.

## Product and review workflow

![Source review workflow](./docs/images/review-workflow.svg)

The review workbench is at `/admin/reviews`. It discovers YouTube metadata using the official API or reads metadata from exact, approved RSS feed hosts. It does not scrape article bodies or fetch transcripts. An operator may submit text only when the source or provider terms allow processing. The AI output remains a private draft until a human verifies each claim and publishes or rejects it. Published findings retain source links and are labeled AI-assisted and human-reviewed; they are not presented as general consensus.

## Architecture

![TechVerdict architecture](./docs/images/architecture.svg)

See [Architecture](./ARCHITECTURE.md) for data boundaries and [Workflow guide](./docs/WORKFLOWS.md) for operating and contributor flows.

## Run locally

### Requirements

- Node.js 24.11 or later and npm 10+
- Docker Desktop with Compose for local PostgreSQL and Redis

### Setup

1. Copy `.env.example` to `.env`. Set `INGESTION_ADMIN_TOKEN` to a unique random secret at least 32 characters long. Provider credentials are optional and stay server-side.
2. Start local services: `docker compose up -d`.
3. Install packages: `npm install`.
4. Apply the schema and seed the catalogue: `npm run db:migrate`, then `npm run db:seed`.
5. Start the app: `npm run dev`, then open [http://localhost:3000](http://localhost:3000).

The seed upserts 128 published laptop records and 26 other technology products. Three named laptop configurations are marked as sourced records; the rest stay labeled as demonstrations until their model-specific data is verified. Specifications retain manufacturer source URLs. A small set of product photos is linked from manufacturer-hosted pages with its source page recorded; image reuse terms should be confirmed before public deployment. The seed does not create review sources, reviewer opinions, ratings or AI findings. An empty generic placeholder record is kept as a draft and stays out of the public catalogue.

## Configuration

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `INGESTION_ADMIN_TOKEN` | Secret required for the private review operator API |
| `YOUTUBE_API_KEY` | Optional server-side YouTube Data API v3 key for metadata search |
| `RSS_ALLOWED_HOSTS` | Comma-separated exact HTTPS feed hostnames allowed for metadata discovery |
| `OPENAI_API_KEY` | Optional server-side OpenAI key for structured drafts from authorized text |
| `OPENAI_MODEL` | Optional model selection for the server-side draft service |
| `CATALOGUE_DEMO_FALLBACK` | Disable the development-only offline preview with `false` |

Never place secrets in browser code or commit `.env`. For YouTube API data, configure a recurring refresh/deletion process within the applicable retention window before production. Do not add feed hosts until their terms permit this use.

## Quality checks

```sh
npm run lint
npm run typecheck
npm test
npx prisma validate
npm run db:generate
npm run build
```

The repository includes a GitHub Actions CI workflow for the repeatable checks. The production build should also be completed in the deployment environment before release.

## Deploying a showable site

Use a managed PostgreSQL database and a Next.js-compatible host such as Vercel. Configure secrets in the host's environment settings, apply committed migrations with `npm run db:deploy`, and run the catalogue seed to load the curated and demonstration records. Add Redis and a separate worker when background ingestion is introduced. Configure HTTPS, error monitoring, backups, rate limits, metadata retention cleanup, and provider quota/cost limits before enabling public ingestion.

## Project plans

The near-term roadmap covers a verified catalogue refresh process, richer source cards, reviewer attribution, comparison views and contributor documentation. Later work adds permitted provider adapters, a queued analysis worker, moderation tools, accessible filters, semantic search, and operational controls. See [ROADMAP.md](./ROADMAP.md).

## License

No open-source license has been selected yet. Contact the project owner before reusing this repository's application code or assets.
