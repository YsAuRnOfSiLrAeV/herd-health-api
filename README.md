# herd-health-api

A small GraphQL API for herd health data, built to learn NestJS and GraphQL in depth.
It models farms, animals and sensor readings (temperature and activity), the kind of data a base station sends from the barn.

## Stack

NestJS 12 (ESM), GraphQL code-first with Apollo, TypeORM, PostgreSQL 16, Docker Compose.

## What is implemented

- Schema with `Farm`, `Animal` and `Reading`, plus queries for single items and lists.
- DataLoader for every relation field (`Animal.farm`, `Farm.animals`, `Animal.readings`, `Reading.animal`). Loaders are created per request, so a nested query runs one SQL query per level instead of one per parent (no N+1).
- Limits on every list. `Farm.animals(limit)` and `Animal.readings(limit)` are limited per parent with `ROW_NUMBER() OVER (PARTITION BY ...)`, so batching and limits work together. Each limit value gets its own loader.
- `ingestReadings` mutation for batches from a base station. It inserts the whole batch with one `INSERT ... ON CONFLICT DO NOTHING` on the unique `(animalId, recordedAt)` key, so a resent batch is safe. Rows for unknown animals are skipped and reported in the result.

## Run it

```bash
docker compose up -d
npm install
npm run start:dev
```

The database settings go in `.env` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
Then open Apollo Sandbox at http://localhost:3000/graphql. Example operations are in `demo.md`.

## Next steps

- Input validation on the input types and per-row rejection of invalid readings.
- Migrations instead of `synchronize`.
- Authentication and farm-level roles.
- Subscriptions for alerts, for example when a temperature reading points to fever.
