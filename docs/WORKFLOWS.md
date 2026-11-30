# TechVerdict Workflows

## Local demo setup

```mermaid
flowchart TD
  A[Clone repository] --> B[Copy .env.example to .env]
  B --> C[Start PostgreSQL and Redis with Docker Compose]
  C --> D[npm install]
  D --> E[npm run db:migrate]
  E --> F[npm run db:seed]
  F --> G[npm run dev]
  G --> H[Search catalogue and inspect product pages]
```

## Review evidence workflow

```mermaid
flowchart LR
  A[Discover permitted source metadata] --> B[Operator checks access and terms]
  B -->|Authorized text| C[Submit source text for structured draft]
  B -->|Not authorized| X[Do not process]
  C --> D[Validate summary and claim evidence]
  D --> E{Human decision}
  E -->|Publish| F[Expose source-linked findings]
  E -->|Reject| G[Remove unpublished AI findings]
  F --> H[Respect provider retention rules]
```

## CI workflow

Each pull request should pass lint, strict TypeScript, unit tests, Prisma schema validation and client generation. A release candidate also requires a production build, live database migration validation and a manual review of catalogue sources, operator access controls, and provider retention configuration.

## Release workflow

1. Review source links and mark configurable specs clearly.
2. Run every quality check documented in the README.
3. Apply migrations to staging and exercise catalogue search plus the review queue with mock providers.
4. Configure secrets only in the hosting provider and schedule provider-data cleanup.
5. Deploy the app, run migrations as a release step, then verify public catalogue pages and the protected operator API.
6. Enable ingestion only after feed permission, API quota, retention, monitoring and moderation procedures are in place.
