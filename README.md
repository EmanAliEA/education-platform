# Education Platform API

Backend API for the Education Platform, built with **NestJS 12**, **PostgreSQL**, **Prisma 8**, and **Redis**.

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
- **Docker & Docker Compose** (for local PostgreSQL and Redis)

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy [.env.example](./.env.example) to `.env` and fill in your values:

```bash
cp .env.example .env
```

For local Docker development, set:
```env
DATABASE_URL=postgresql://postgres:postgres_password@localhost:5433/education_platform_db?schema=public
REDIS_URL=redis://localhost:6380
```

### 3. Start local services (PostgreSQL & Redis)

```bash
docker compose up -d
```

This starts:

| Service | Default Local URL / Port |
| :--- | :--- |
| PostgreSQL 16 | `localhost:5433` |
| Redis 7 | `localhost:6380` |
| pgweb (DB UI) | `http://localhost:8083` |
| Redis Commander (Redis UI) | `http://localhost:8084` |

*(Ports can be overridden in `.env` — see [.env.example](./.env.example).)*

### 4. Set up the database (Prisma 8)

```bash
npm run contract:emit
npx prisma db migrate
```

For schema editing, migrations, and troubleshooting, read the full **[Prisma 8 Developer Guide](./PRISMA_GUIDE.md)**.

### 5. Run the application

```bash
# Development (watch mode)
npm run start:dev

# Production build & run
npm run build
npm run start:prod
```

- **API Base URL:** `http://localhost:4000/api/v1`
- **Swagger Docs:** `http://localhost:4000/docs`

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

## Useful Scripts

| Command | Description |
| :--- | :--- |
| `npm run start:dev` | Start server in watch mode |
| `npm run build` | Compile the project |
| `npm run contract:emit` | Regenerate Prisma 8 contract & TypeScript types |
| `npm test` | Run unit tests (Vitest) |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:cov` | Run tests with coverage |
| `npm run lint` | Lint codebase (Oxlint) |
| `npm run format` | Format code (Prettier) |

---

## Documentation

- **[Prisma 8 Guide & Cheat Sheet](./PRISMA_GUIDE.md)** — schema syntax rules, migrations, daily workflow, and troubleshooting.
- **[Environment Variables](./.env.example)** — all required and optional configuration variables.

---

## Observability (Optional)

This project is instrumented with [NestJS Observe](https://observe.nestjs.com) for tracing, logs, metrics, and error tracking. To connect it:

```bash
npx @nestjs/observe link
```

Approve the code in your browser to write `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` into `.env`.
