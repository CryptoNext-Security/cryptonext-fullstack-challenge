# cryptonext-fullstack-challenge

## Getting started

### 1. Fork this repository

Click **Fork** to create your own copy, then clone it:

### 2. Configure environment variables

```bash
cp .env.exemple .env
```

Edit `.env` if you want to change the default credentials (optional — the defaults work out of the box).

### 3. Start the database

```bash
docker compose up -d
```

This spins up a PostgreSQL 18 instance on `localhost:5432`, applies the schema (`init-scripts/01-schema.sql`), and seeds it with sample data (`init-scripts/02-seed.sql`).

## Exercise

See [EXOS.md](./EXOS.md) for the full challenge description.
