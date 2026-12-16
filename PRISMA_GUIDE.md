# Prisma 8 Developer Guide & Cheat Sheet

This project uses **Prisma 8** (`@prisma/orm-postgres`), which introduces a contract-first architecture for querying PostgreSQL in fully typed TypeScript — with autocomplete for every table, column, and relation.

---

## Requirements

- **PostgreSQL 15 or newer.** Older servers are not supported. Run `SELECT version()` against your server to verify.
- The CLI never connects to your database without explicit consent. Pass `--probe-db` to `npx prisma orm init` if you want `init` to verify the server version itself.

---

## Project Files & Architecture

| File | Purpose |
| :--- | :--- |
| [`src/prisma/contract.prisma`](src/prisma/contract.prisma) | Your data contract — define models and enums here |
| [`prisma.config.ts`](prisma.config.ts) | CLI configuration (contract path + `DATABASE_URL`) |
| [`src/prisma/db.ts`](src/prisma/db.ts) | Database client (`import { db } from './prisma/db.js'`) |
| [`src/prisma/types.ts`](src/prisma/types.ts) | Shared helper types (`PrismaModel`, `PrismaField`, enums) |
| `src/prisma/contract.json` | Compiled contract (generated — commit to git) |
| `src/prisma/contract.d.ts` | Generated TypeScript types for autocomplete (commit to git) |

### Companion files
Whenever you change `src/prisma/contract.prisma`, run `npm run contract:emit` (`npx prisma contract emit`) to regenerate:
- **`contract.json`** — tells your application what models exist (similar to a lockfile).
- **`contract.d.ts`** — powers autocomplete and type checking in your editor.

Commit both generated files to Git.

### Configuration (`prisma.config.ts`)
[`prisma.config.ts`](prisma.config.ts) tells the CLI where your contract lives and loads `DATABASE_URL` from `.env`:

```typescript
import 'dotenv/config';
import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';

export default definePrismaConfig({
  orm: ormConfig({
    contract: './src/prisma/contract.prisma',
    db: {
      connection: process.env['DATABASE_URL']!,
    },
  }),
});
```

### Querying Example

```typescript
import { db } from './prisma/db.js';

const user = await db.orm.public.User
  .select('id', 'name', 'phone', 'role')
  .where((u) => u.phone.eq('+971501234567'))
  .first();
```

---

## Quick Command Reference

| Action | Prisma 7 (Old) | Prisma 8 (This Project) |
| :--- | :--- | :--- |
| **Schema file** | `prisma/schema.prisma` | `src/prisma/contract.prisma` |
| **Format schema** | `npx prisma format` | `npx prisma contract format` |
| **Generate types / validate** | `npx prisma generate` / `validate` | `npm run contract:emit` (`npx prisma contract emit`) |
| **Initialize DB tables** | — | `npx prisma db init` |
| **Plan migration (create files only)** | `npx prisma migrate dev --create-only` | `npx prisma migration plan --name <name>` |
| **Apply migrations to DB** | `npx prisma migrate deploy` | `npx prisma db migrate` |
| **Direct DB sync (no migration files)** | `npx prisma db push` | `npx prisma db update` |
| **Check migration status** | `npx prisma migrate status` | `npx prisma migration status` |
| **Seed database** | `npx prisma db seed` | `npm run seed` |

---

## 1. Syntax Rules for `src/prisma/contract.prisma`

1. **Header:** Every contract file must start with:
   ```prisma
   // use prisma-8
   ```
2. **No `generator` or `datasource` blocks:**
   - Connection string is configured in `prisma.config.ts`.
   - Client types are generated via `npm run contract:emit` into `src/prisma/contract.d.ts` and `src/prisma/contract.json`.
3. **Field syntax differences:**
   - **Client-generated UUID:** Write `@id @onCreate(uuid(7))` (or `uuid()`) instead of `@id @default(uuid())`.
   - **Updated timestamp:** Write `updatedAt temporal.UpdatedAt` instead of `@updatedAt`.
   - **Created timestamp:** Write `createdAt DateTime @default(now()) @onCreate(now())`.
   - **Decimal precision/scale:** Write `Decimal(precision: 10, scale: 2)` instead of `@db.Decimal(10, 2)`.
   - **Check constraints:** Native model-level attribute supported:
     ```prisma
     @@check(expression: sql`"xPct" >= 0 AND "xPct" <= 100`, name: "chk_hotspot_x_pct_range")
     ```

---

## 2. First-Time Project / Database Setup

When setting up the project on a fresh machine or empty database:

```bash
# 1. Start PostgreSQL and Redis containers
docker compose up -d

# 2. Format schema and emit TypeScript types
npx prisma contract format
npm run contract:emit

# 3. Create the initial baseline migration package
npx prisma migration plan --from @empty --name init_database

# 4. Apply the migration to PostgreSQL
npx prisma db migrate
```

*(Alternatively, for a quick table init without migration files, you can run `npx prisma db init`.)*

---

## 3. Day-to-Day Workflow: Updating the Schema

Whenever you add, modify, or remove models/fields in `src/prisma/contract.prisma`:

### Workflow A: Production / Migration Workflow (Recommended)
Use this when you want version-controlled migration files in Git:

```bash
# Step 1: Format your contract
npx prisma contract format

# Step 2: Compile contract & generate TypeScript types
npm run contract:emit

# Step 3: Plan the migration (creates files in migrations/app/)
npx prisma migration plan --name describe_your_change

# Step 4: Apply the planned migration to your database
npx prisma db migrate
```

### Workflow B: Fast Prototyping (Local Dev Only)
Use this when testing ideas without creating migration files yet:

```bash
# Step 1: Compile types
npm run contract:emit

# Step 2: Directly sync your live database to match contract.prisma
npx prisma db update
```

---

## 4. Troubleshooting Common Errors

### `[DRIVER.CONNECTION_FAILED] Database connection failed`
- **Reason:** PostgreSQL is not running or unreachable.
- **Fix:** Start your Docker container:
  ```bash
  docker compose up -d
  ```

### `[MIGRATION.PATH_UNREACHABLE] No on-disk migrations for contract space "app"`
- **Reason:** `prisma db migrate` was run, but `migrations/app/` is empty.
- **Fix:** Plan the migration first:
  ```bash
  npx prisma migration plan --from @empty --name init_database
  ```

### `[MIGRATION.MARKER_MISMATCH] The database is at a contract that is not in the migration graph`
- **Reason:** The live database marker is at a version not matching `migrations/app/` (e.g., after a migration was deleted or re-planned).
- **Fix:** Reconcile your live database to the current contract:
  ```bash
  npx prisma db update
  ```

### `[MIGRATION.PLAN_ORIGIN_UNKNOWN] Cannot determine the plan origin`
- **Reason:** Attempting to plan a new migration before running `prisma db migrate` to establish the `db` ref.
- **Fix:** Apply the pending migration first:
  ```bash
  npx prisma db migrate
  ```

---

## 5. Local Dev Database Connection Info

Matching [docker-compose.yml](docker-compose.yml) defaults (override in `.env` if needed):
- **Host:** `localhost`
- **Port:** `5433` (maps to container port `5432`)
- **Database:** `education_platform_db`
- **User:** `postgres`
- **Password:** `postgres_password`
- **Connection String:** `postgresql://postgres:postgres_password@localhost:5433/education_platform_db?schema=public`

---

## 6. Monorepo Notes (pnpm Workspaces)

If this project lives inside a pnpm workspace:
- **Catalogs:** When `pnpm-workspace.yaml` defines a `catalogs` entry for `prisma` or `@prisma/orm-postgres`, pnpm uses that catalog version everywhere. Update or remove the catalog entry and re-run `pnpm install` if you want `latest`.
- **`pnpm dlx`:** `pnpm dlx prisma@latest orm init …` works in any directory, though inside a workspace pnpm still resolves dependencies through the workspace's catalog/overrides rather than the registry.
