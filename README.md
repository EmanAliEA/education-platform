# Education Platform API

Backend API for the Education Platform, built with **NestJS 12**, **PostgreSQL 16**, **Prisma 8**, and **Redis 7**.

## Tech Stack

- **Framework:** NestJS 12 (TypeScript, ESM)
- **Database & ORM:** PostgreSQL 16 + Prisma 8 (`@prisma/orm-postgres`) — see [PRISMA_GUIDE.md](./PRISMA_GUIDE.md)
- **Cache & OTP Store:** Redis 7 (`ioredis`)
- **Authentication:** `@nestjs/authentication` (JWT tokens + password hashing), OTP via Twilio SMS / Resend Email
- **API Docs:** OpenAPI / Swagger UI at `/docs`
- **Testing & Tooling:** Vitest, Oxlint, Prettier
- **Observability:** NestJS Observe

---

## Prerequisites

- **Node.js** 22+ (or 24)
- **pnpm** (`corepack enable` or `npm i -g pnpm`)
- **Docker & Docker Compose** (for local PostgreSQL and Redis)

---

## First-Time Setup (Step-by-Step)

Follow these steps in order the first time you run the project:

### 1. Clone & install dependencies

```bash
git clone <repo-url>
cd education-platform
pnpm install
```

### 2. Create `.env`

Copy [.env.example](./.env.example) to `.env`:

```bash
cp .env.example .env
```

Update `.env` with your local values (matching [docker-compose.yml](./docker-compose.yml)):

```env
PORT=4000
NODE_ENV=development
JWT_SECRET=replace-with-a-long-random-secret
DATABASE_URL=postgresql://postgres:postgres_password@localhost:5433/education_platform_db?schema=public
REDIS_URL=redis://localhost:6380
REDIS_KEY_PREFIX=edu:
```

*(Generate a strong `JWT_SECRET` with `openssl rand -hex 32`.)*

### 3. Start Docker containers (PostgreSQL & Redis)

Make sure Docker Desktop is running, then start the containers:

```bash
docker compose up -d
```

Verify all containers are healthy:

```bash
docker compose ps
```

| Service | Local Address |
| :--- | :--- |
| PostgreSQL 16 | `localhost:5433` |
| Redis 7 | `localhost:6380` |
| pgweb (Postgres UI) | `http://localhost:8083` |
| Redis Commander (Redis UI) | `http://localhost:8084` |

### 4. Initialize the database (first time)

Emit the Prisma 8 contract/types and apply migrations to PostgreSQL:

```bash
pnpm run contract:emit
pnpm exec prisma db migrate
```

*(If `migrations/app/` is empty on a fresh project, plan the initial migration first: `pnpm exec prisma migration plan --from @empty --name init_database`, then run `pnpm exec prisma db migrate`.)*

### 5. Run the API

```bash
pnpm run start:dev
```

- **API Base URL:** `http://localhost:4000`
- **Swagger Docs:** `http://localhost:4000/docs`

---

## Docker Commands

```bash
# Start containers in background
docker compose up -d

# Check running containers
docker compose ps

# View container logs
docker compose logs -f

# Stop containers (keeps database data)
docker compose down

# Stop containers AND wipe all local DB/Redis data (fresh reset)
docker compose down -v
```

---

## Updating the Database (When You Change the Schema)

Whenever you add, edit, or remove models/fields in [`src/prisma/contract.prisma`](./src/prisma/contract.prisma):

### Option A: With migration files *(Recommended)*

```bash
# 1. Format schema & regenerate TypeScript types
pnpm exec prisma contract format
pnpm run contract:emit

# 2. Create a new migration in migrations/app/
pnpm exec prisma migration plan --name describe_your_change

# 3. Apply the migration to PostgreSQL
pnpm exec prisma db migrate
```

### Option B: Quick local sync *(No migration files — local dev only)*

```bash
pnpm run contract:emit
pnpm exec prisma db update
```

For full Prisma 8 syntax rules and error troubleshooting, see **[PRISMA_GUIDE.md](./PRISMA_GUIDE.md)**.

---

## Useful Scripts

| Command | Description |
| :--- | :--- |
| `pnpm run start:dev` | Start server in watch mode |
| `pnpm run build` | Build for production (`dist/`) |
| `pnpm run start:prod` | Run production build (`node dist/main`) |
| `pnpm run contract:emit` | Regenerate Prisma 8 contract & TypeScript types |
| `pnpm test` | Run unit tests (Vitest) |
| `pnpm run test:watch` | Run unit tests in watch mode |
| `pnpm run test:e2e` | Run end-to-end tests |
| `pnpm run test:cov` | Run tests with coverage |
| `pnpm run lint` | Lint codebase (Oxlint) |
| `pnpm run format` | Format code (Prettier) |

---

## Project Structure

```text
src/
├── main.ts                # App bootstrap, security headers, validation, Swagger
├── app.module.ts          # Root module
├── auth/                  # Auth, OTP, SMS, and Email modules
├── users/                 # Users CRUD, DTOs, entities
├── prisma/                # Prisma 8 contract, generated types, db client, shared types
├── redis/                 # Redis client service
└── common/                # Shared modules (e.g. rate limiting)
migrations/                # Prisma 8 database migrations
test/                      # E2E tests
```

---

## Documentation

- **[Prisma 8 Guide & Cheat Sheet](./PRISMA_GUIDE.md)** — schema syntax rules, migrations, daily workflow, and troubleshooting.
- **[Environment Variables](./.env.example)** — all required and optional configuration variables.

---

## Observability (Optional)

This project is instrumented with [NestJS Observe](https://observe.nestjs.com) for tracing, logs, metrics, and error tracking. To connect it:

```bash
pnpm dlx @nestjs/observe link
```

Approve the code in your browser to write `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` into `.env`.
