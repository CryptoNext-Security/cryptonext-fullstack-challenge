# Technical Challenge - Senior Fullstack TypeScript Developer

This repository contains a pre-configured PostgreSQL 18 database with seed data to build a backend and frontend as part of our Fullstack TypeScript evaluation.

## Database Schema

### `events`

| Column       | Type                        | Description                         |
| ------------ | --------------------------- | ----------------------------------- |
| id           | UUID (v7)                   | Primary key                         |
| assetId      | TEXT                        | Asset identifier                    |
| assetType    | TEXT                        | certificate, ssh-key, api-key       |
| algorithm    | ENUM `algorithms`           | Cryptographic algorithm used        |
| severity     | ENUM `severities`           | Event severity level                |
| sourceIp     | TEXT                        | Source IP address of the event      |
| observedAt   | TIMESTAMP WITH TIME ZONE    | Event observation timestamp         |
| eventType    | ENUM `eventTypes`           | Type of event                       |

### Enums

| Enum         | Values                                                            |
| ------------ | ----------------------------------------------------------------- |
| algorithms   | `RSA2048`, `RSA1024`, `ECDSA-P256`, `Ed25519`, `SHA1`, `3DES`     |
| severities   | `info`, `warning`, `critical`                                     |
| eventTypes   | `observed`, `rotation`, `expiration-warning`, `error`             |

## Expected Stack

- Monorepo
- TypeScript
- PostgreSQL

### Backend

#### Required Endpoints

##### `GET /events`

Supports filtering via query parameters (assetType, algorithm, severity, date range) and pagination.

##### `GET /stats/events-per-day`

Returns the number of events per day over a given period.

#### Requirements

- Reasonably optimized queries.
- Input validation and clean error handling.

### Frontend

#### Required Page

- Main dashboard with global filters and chart (events per day).
- Paginated events table.
- Clear component structure and reusable code.
- Simple, readable UX.

## What matters

- All code should be written in TypeScript with strict typing. We expect end-to-end type safety across the database access layer, API contracts, and frontend usage.
- Design the API and frontend with scalability in mind, even though the dataset is small. In production, tables can have hundreds of millions of rows.
- We will pay particular attention to behavior under large datasets, correctness of pagination, filter consistency, and how edge cases are documented.
- AI tools are allowed. However, candidates remain fully responsible for the submitted code and must be able to explain and justify all technical choices.
- The README.md should explain how to set up, run, and use the application.

### Bonus

- Docker / Docker Compose.
- Basic CI pipeline.
- OpenAPI documentation.
