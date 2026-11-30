# TechVerdict Roadmap

## Phase 1 — Foundation (complete)

- [x] Next.js App Router, responsive shell, strict TypeScript, lint and test setup
- [x] PostgreSQL data model, Prisma migrations and demonstration seed conventions
- [x] Separate product specifications, reviewer findings, community opinions and AI conclusions
- [x] Disable public login and registration during the prototype phase

## Phase 2 — Catalogue and review evidence (implemented; operator setup remains)

- [x] Product search, category filtering, catalogue selection and product detail pages
- [x] 128 published laptop demonstration records and 26 other technology product entries with sourced specifications
- [x] Token-protected YouTube metadata discovery and exact-host RSS metadata imports
- [x] Permission-gated AI drafting with source-linked pros and cons and human approval/rejection
- [x] Public pages show approved, source-specific, human-reviewed findings with AI attribution
- [ ] Configure provider credentials, approved RSS sources and a retention cleanup schedule
- [ ] Add real permitted review evidence after operator setup and human review

## Phase 3 — Better research and comparisons

- [ ] Verified specification refresh workflow with model/configuration and region-level provenance
- [ ] Product comparison views, saved comparisons and accessible advanced filters
- [ ] Richer reviewer/source cards and source-level publication dates
- [ ] Search by hardware attributes such as processor, graphics, memory, display and price

## Phase 4 — Moderated community features

- [ ] Community reviews, ratings, helpful votes, reports and moderation queues
- [ ] Bookmarks and personal dashboard, with server-side authorization for every protected action
- [ ] Distinguish community opinion from independent reviewer findings in every surface

## Phase 5 — Scalable ingestion and analysis

- [ ] Permitted provider adapters, durable ingestion queue and separate background worker
- [ ] Structured claim extraction with evidence validation, model/prompt version tracking and cost controls
- [ ] Duplicate-source detection and review freshness signals without deriving defect rates from source counts
- [ ] Semantic search after the catalogue and evidence taxonomy are stable

## Phase 6 — Production operations

- [ ] Managed database, backups, retention automation, rate limits and monitoring
- [ ] Security review, accessibility review, load checks and full authorization test coverage
- [ ] API documentation, operator runbooks, deployment automation and incident response guide
- [ ] Locale-aware currency and region-specific product availability

## Verification record

Phase 1 verified on 2026-11-29: Prisma schema validation/client generation, lint, TypeScript, Vitest and production build passed. Initial PostgreSQL migration was created.

Phase 2 work on 2026-11-30: review ingestion/operator workflow, catalogue search and the expanded demonstration catalogue were implemented. Unit, lint, type, and Prisma checks passed before the latest catalogue expansion. The production build could not complete in the current Windows workspace because Next.js static output writes failed with `EPERM` under `.next`; retry in a clean Linux CI or deployment environment. No external review content has been ingested because provider credentials and an approved processing source were not configured. No reviewer opinions or AI findings are present in the seed data.
