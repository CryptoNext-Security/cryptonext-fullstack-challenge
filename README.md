# Cryptonext Fullstack Challenge

Monorepo TypeScript for monitoring cryptographic security events: Fastify API, Drizzle ORM, PostgreSQL, shared Zod contracts, and a Next.js dashboard.

## Prerequisites

- **Node.js** 20+ (22 recommended for Docker builds)
- **pnpm** 9+ (`npm install -g pnpm`)
- **Docker Desktop** with Docker Compose

---

## How to run the project

Two modes are available:

| Mode | Best for | Command |
|------|----------|---------|
| **Docker (full stack)** | Quick demo, evaluation, first run | `docker compose up --build` |
| **Local development** | Day-to-day coding with hot reload | `pnpm dev` (Postgres via Docker) |

### URLs once running

| Service | URL |
|---------|-----|
| Dashboard | http://localhost:3000 |
| API | http://localhost:3001 |
| OpenAPI / Swagger | http://localhost:3001/docs |
| Health check | http://localhost:3001/health |
| PostgreSQL | `localhost:5432` |

---

## Option A — Full stack with Docker (recommended)

Single command to start **Postgres + API + Web**:

```bash
cp .env.exemple .env
docker compose up --build
```

Add `-d` to run in the background:

```bash
docker compose up --build -d
```

What happens on startup:

1. PostgreSQL starts and applies [init-scripts/01-schema.sql](init-scripts/01-schema.sql) + [init-scripts/02-seed.sql](init-scripts/02-seed.sql) (~10,000 events)
2. The API container applies [migrations/001-add-indexes.sql](migrations/001-add-indexes.sql) automatically
3. The API becomes healthy, then the Next.js dashboard starts

**Verify it works:**

```bash
docker compose ps
curl http://localhost:3001/health
# Expected: {"status":"ok","database":"up"}
```

Then open http://localhost:3000 in your browser.

**Useful Docker commands:**

```bash
docker compose logs -f api      # API logs
docker compose logs -f web      # Frontend logs
docker compose down             # Stop all services
docker compose down -v          # Stop and delete database volume (reset data)
```

---

## Option B — Local development

Use Docker only for Postgres, run API and frontend locally with hot reload.

### 1. Environment

```bash
cp .env.exemple .env
```

Default values work out of the box. Key variables:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string |
| `API_PORT` | Fastify port (default `3001`) |
| `NEXT_PUBLIC_API_URL` | API URL used by Next.js rewrites |
| `CORS_ORIGIN` | Allowed browser origin for the API |

### 2. Start PostgreSQL only

```bash
docker compose up -d postgres
```

On first run, the schema and seed data are applied automatically.

### 3. Install dependencies

```bash
pnpm install
pnpm approve-builds --all
```

If pnpm blocks build scripts on first install, approve `esbuild`, `sharp`, and `unrs-resolver`.

### 4. Apply performance indexes

```bash
pnpm db:migrate
```

Required in local dev (Docker applies this automatically for the API container).

### 5. Start API + dashboard

```bash
pnpm dev
```

This runs `@cryptonext/api` and `@cryptonext/web` in parallel.

### 6. Verify

- http://localhost:3001/health → `database: "up"`
- http://localhost:3001/events?limit=5 → JSON with events
- http://localhost:3000 → dashboard with filters, chart, and paginated table

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `docker` not found | Install Docker Desktop and restart the terminal |
| `pnpm` not found | Run `npm install -g pnpm` |
| API returns `503` on `/health` | Wait for Postgres to be ready, or run `docker compose up -d postgres` |
| Port `3000` or `3001` already in use | Stop the conflicting process or change `API_PORT` in `.env` |
| Dashboard loads but no data | Check API health at http://localhost:3001/health |
| Chart is empty with default filters | Should not happen with default seed range; verify `from`, `to`, and `granularity` in the URL |
| `Period cannot exceed …` error on chart | Switch to month/year granularity or narrow the date range (max 90 buckets) |
| Reset database completely | `docker compose down -v` then `docker compose up -d postgres` and `pnpm db:migrate` |

---

## Project structure

```
apps/
  api/     Fastify backend (Clean Architecture)
  web/     Next.js dashboard
packages/
  contracts/  Shared Zod schemas and inferred types
migrations/   SQL index migrations
init-scripts/ Existing schema and seed data
```

## Architecture decisions

### Pagination

`GET /events` uses **cursor-based (keyset) pagination** on `(observedAt DESC, id DESC)` instead of offset pagination.

Why:

- Offset pagination degrades on very large tables (hundreds of millions of rows).
- UUID v7 primary keys are time-correlated and provide a stable tie-breaker.

Cursor format: base64url-encoded JSON `{ observedAt, id }`.

### Filter consistency

Table, KPIs, and chart share the same filters from the URL (`assetType`, `algorithm`, `severity`, `from`, `to`).

**Default dashboard period** (seed data range):

- `from=2026-01-01`
- `to=2026-04-29`
- `granularity=month`

This keeps the table, summary KPIs, and chart aligned on first load. Users can still change or reset filters at any time.

`GET /stats/events-per-day` additionally accepts `granularity` (`day`, `month`, `year`). If a day-level range exceeds 90 buckets, the API rejects it; the UI auto-coarsens to month when possible.

Date filters are **inclusive at UTC day boundaries**:

- `from=2026-04-29` includes events from `2026-04-29T00:00:00.000Z`
- `to=2026-04-29` includes events until `2026-04-29T23:59:59.999Z`

### Index strategy

Indexes are defined in [migrations/001-add-indexes.sql](migrations/001-add-indexes.sql):

- `("observedAt" DESC, id DESC)` for default listing
- Composite indexes on common filters + observed time

For future scale, a BRIN index on `"observedAt"` is a reasonable evolution for append-only event streams.

## API

### `GET /events`

Query parameters:

| Param | Type | Description |
|-------|------|-------------|
| assetType | certificate, ssh-key, api-key | Optional filter |
| algorithm | enum | Optional filter |
| severity | info, warning, critical | Optional filter |
| from | ISO date/datetime | Optional lower bound |
| to | ISO date/datetime | Optional upper bound |
| cursor | string | Opaque pagination cursor |
| limit | 1-100 (default 20) | Page size |

Response:

```json
{
  "items": [],
  "nextCursor": "…",
  "hasNextPage": true
}
```

### `GET /stats/events-per-day`

Uses the same filters as `/events`, plus a `granularity` parameter for time bucketing.

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| granularity | `day`, `month`, `year` | `day` | Bucket size for the chart |
| from / to | ISO date/datetime | — | Optional date bounds (inclusive, UTC) |

**Default windows** when `from` / `to` are omitted (API-only calls):

| Granularity | Default span | Max buckets |
|-------------|----------------|-------------|
| `day` | last 30 days ending at seed `to` | 90 |
| `month` | last 12 months ending at seed `to` | 90 |
| `year` | last 5 years ending at seed `to` | 90 |

The dashboard initializes `from` / `to` to the seed range, so API defaults are mainly relevant for direct API usage.

Guardrails use a single cap of **90 buckets** per granularity. The UI may auto-coarsen from `day` to `month` when the selected range is too wide.

Response:

```json
{
  "granularity": "month",
  "data": [
    {
      "period": "2026-04",
      "count": 42,
      "info": 10,
      "warning": 20,
      "critical": 12
    }
  ],
  "from": "2026-04",
  "to": "2026-04"
}
```

`period` format depends on granularity:

- `day` → `YYYY-MM-DD`
- `month` → `YYYY-MM`
- `year` → `YYYY`

### Edge cases

| Case | Behavior |
|------|----------|
| `from > to` | `400 VALIDATION_ERROR` |
| Stats range exceeds max buckets for granularity | `400 VALIDATION_ERROR` |
| Invalid granularity | `400 VALIDATION_ERROR` |
| Invalid cursor | `400 INVALID_CURSOR` |
| Empty result set | `200` with empty `items` / `data` |
| Invalid URL filter values | Ignored client-side with warning banner |
| Last page | `hasNextPage: false`, `nextCursor: null` |

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run API and web in parallel (local development) |
| `pnpm build` | Build all packages |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint on api, contracts, and web |
| `pnpm test` | API + web unit tests |
| `pnpm db:migrate` | Apply SQL index migration (local dev) |

## OpenAPI

Swagger UI is available at `/docs` when the API is running.

## CI

GitHub Actions workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

1. Install dependencies
2. Typecheck
3. Seed PostgreSQL
4. Apply migrations
5. Run tests
6. Build API and web
