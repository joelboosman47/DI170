# Neon (Postgres) + Drizzle — How It Works in This Project

**One sentence:** Neon is the cloud database, `postgres-js` is the wire that talks to it, Drizzle is the typed way your code writes queries, and Drizzle Kit is the tool that turns your schema into real tables.

```
Your code (controllers)               Typed queries, no raw SQL strings
       │  import { db } from "../db/connection.js"
       ▼
drizzle-orm  (ORM / query builder)    db.select().from(users).where(...)
       │
       ▼
postgres-js  (driver / "postgres")    Opens TCP connection, sends SQL, returns rows
       │
       ▼  DATABASE_URL  (over HTTPS/TCP, sslmode=require)
Neon — hosted Postgres                The actual database: tables + data on disk
       ▲
       │  drizzle-kit (CLI, build-time only)
       └─ drizzle.config.ts + drizzle/*.sql  Creates / alters tables via migrations
```

**Why hosted at all?** Render's free plan wipes its local disk on every restart/redeploy. Data in Neon survives because it lives outside Render. Your server code is identical everywhere — only `DATABASE_URL` changes.

---

## 1. The four pieces (don't confuse them)

| Piece | Package | Job | Runs when? |
|---|---|---|---|
| **Neon** | — (service) | Hosts Postgres. Stores tables + rows. Gives you a connection string. | Always (cloud) |
| **postgres-js** | `postgres` | Driver. Actually opens the connection and executes SQL. | Runtime (server start) |
| **Drizzle ORM** | `drizzle-orm` | Query builder. Lets you write `db.select()...` in TypeScript instead of SQL strings, with autocomplete/type safety. | Runtime (every query) |
| **Drizzle Kit** | `drizzle-kit` (devDependency) | CLI. Reads your schema, generates migration `.sql` files, applies them, opens Drizzle Studio. | Manually / at build time only |
| **drizzle-zod** | `drizzle-zod` | Bonus bridge: auto-derives Zod validation schemas from your Drizzle tables. | Runtime (validating request bodies) |

**Analogy:** Neon = a rented filing cabinet in another building. `postgres-js` = the courier who carries messages to/from it. Drizzle ORM = the language you write messages in. Drizzle Kit = the architect who builds the cabinet's drawers (tables) from your blueprint.

---

## 2. File-by-file map

| File | What it is | Do you edit it? |
|---|---|---|
| `server/src/db/schema.ts` | **Source of truth.** In code, what tables/columns exist. | Yes — edit first, then migrate |
| `server/src/db/connection.ts` | **Runtime connection.** Creates the shared `db` object every controller imports. | Rarely (only to change connection options) |
| `server/drizzle.config.ts` | **Kit config.** Tells the CLI where the schema is and which DB to migrate. | Rarely |
| `server/drizzle/*.sql` | **Generated migrations.** Real `CREATE TABLE` SQL, auto-produced from `schema.ts`. | **Never by hand** — regenerate |
| `server/drizzle/meta/` | **Migration bookkeeping.** `_journal.json` = ordered list of migrations; `*_snapshot.json` = schema state at that point. Kit uses these to diff. | Never |
| `server/.env` + `.env.example` | **Config.** Holds the real `DATABASE_URL` (and JWT secret). `.example` is the safe template committed to git. | `.env` locally; never commit it |
| `render.yaml` | **Deploy config.** Declares `DATABASE_URL` must be set in the Render dashboard (`sync: false` = prompted, never stored in git). | Rarely |
| `server/package.json` | **Scripts.** `db:generate` / `db:migrate` / `db:studio`. | Rarely |
| Root `package.json` | **Build pipeline.** Its `build` script runs `db:migrate` on deploy, so tables exist before the app starts. | Rarely |
| `server/src/controllers/*.ts` | **Consumers.** Call `db.insert/select/...`. The only files that actually query. | Yes — your features |

Note: comments in `connection.ts` / `.env.example` mention a local Docker Postgres (`docker-compose.yml`) as a dev alternative, but that file does not exist in this repo — currently the same Neon string is used locally and in production.

---

## 3. The three files that matter most

### 3.1 `server/src/db/schema.ts` — the blueprint

Defines tables in TypeScript. `pgTable` = Postgres table, `serial` = auto-incrementing integer, `text/integer/timestamp` = column types, `.unique()/.notNull()/.defaultNow()` = constraints.

```ts
users:  id, username (unique), email (unique), passwordHash, createdAt
games:  id, userId (FK → users.id), result ("win"|"loss"|"draw"),
        movesCount, durationSeconds (nullable), playedAt
```

Key ideas:
- **camelCase in TS, snake_case in Postgres:** `passwordHash` → `password_hash`. Drizzle maps them; the DB only sees snake_case.
- **Foreign key:** `games.userId` references `users.id` — a game can't point to a non-existent user (enforced by Postgres, see the `ALTER TABLE ... ADD CONSTRAINT` in the migration).
- **Only final results are stored** (result + move count + duration), not every move — keeps history/leaderboard queries simple.

### 3.2 `server/src/db/connection.ts` — the live connection

Runs once when the server starts. This is the *only* place that reads `DATABASE_URL`:

```ts
const client = postgres(connectionString, { prepare: false });
export const db = drizzle({ client, schema });
```

- `postgres(...)` = `postgres-js` opens the connection to Neon.
- `drizzle({ client, schema })` = wraps it so `db.select()` knows your tables.
- `prepare: false` is **required for Neon pooled connections**: Neon routes through PgBouncer in transaction mode, which doesn't support prepared statements. Harmless for direct connections.
- Exports one shared `db` — controllers import it; you never create a connection per request.

### 3.3 `server/drizzle.config.ts` — config for the CLI (not the app)

```ts
defineConfig({
  schema: "./src/db/schema.ts",   // blueprint to read
  out: "./drizzle",               // where to write .sql migrations
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "postgresql://...localhost..." },
})
```

Note: the app itself never imports this file. Only `drizzle-kit` commands read it.

---

## 4. Migrations: how schema changes reach Neon

```
1. EDIT       schema.ts            (add a column, new table, ...)
      │
2. GENERATE   pnpm db:generate     → drizzle-kit diffs schema.ts vs meta/*_snapshot.json
      │                              → writes a NEW drizzle/NNNN_*.sql + snapshot
      ▼
3. APPLY      pnpm db:migrate      → drizzle-kit runs the .sql against DATABASE_URL
                                     → Neon now has the new table/column
```

- `drizzle/0000_lively_monster_badoon.sql` is the first generated migration — it contains the `CREATE TABLE "users"` / `CREATE TABLE "games"` + the foreign key, in plain SQL.
- **On Render:** the root `build` script runs `db:migrate` automatically during deploy, so the DB is always up to date — that's why `DATABASE_URL` must be set in Render *before* the first deploy.
- Editing a `.sql` file by hand breaks the diff chain (snapshot no longer matches). Always change `schema.ts` and regenerate.

---

## 5. Connection string & environment

```
Neon dashboard → Connection details → copy:
postgresql://<user>:<password>@ep-xxxx-pooler.<region>.aws.neon.tech/<db>?sslmode=require
```

- Put it in `server/.env` as `DATABASE_URL=...` locally; set it in Render's dashboard for production. `.gitignore` excludes `.env`, so the password never reaches git.
- **Pooled vs direct URL:** append `-pooler` in the host for the pooled URL (good for serverless/many short connections). This project uses the pooled URL form (per `.env.example`), hence `prepare: false`.
- `sslmode=require` is mandatory — the connection is encrypted; Neon rejects unencrypted ones.

---

## 6. How your code actually queries (in the controllers)

All controllers follow the same pattern: `import { db }`, `await` every query (network DB = async, unlike a local file DB), results come back as **arrays**.

| Controller | What it does with Drizzle |
|---|---|
| `auth.controller.ts` | `db.insert(users).values(...).returning()` on register; `db.select().from(users).where(eq(users.email, ...))` on login/`me`. |
| `games.controller.ts` | `db.insert(games)...` to save a result; `db.select().from(games).where(eq(games.userId, ...)).orderBy(desc(games.playedAt))` for history. |
| `leaderboard.controller.ts` | Live aggregation: `select({ wins: sql\`sum(case when result='win' ...)\` })...innerJoin(users).groupBy(...).orderBy(...).limit(5)` — stats are computed on the fly, no separate stats table. |

Two things worth knowing:

- **Validation:** `createInsertSchema(users)` (from `drizzle-zod`) auto-builds a Zod schema from your table, then `.omit(...)`/`.extend(...)` trims it (e.g. client sends `password`, server stores `passwordHash`). Validation runs *before* any query.
- **Errors:** a duplicate username/email makes Postgres reject the insert with SQLSTATE `23505` (unique_violation). Drizzle wraps it, so the code checks `error.cause.code === "23505"` to return `409 Username or email already taken`.

---

## 7. Commands cheat sheet

Run from `server/` (or use the root shortcuts like `pnpm db:generate`):

| Command | What it does |
|---|---|
| `pnpm db:generate` | Diff `schema.ts` → create a new migration in `drizzle/` |
| `pnpm db:migrate` | Apply pending migrations to the DB at `DATABASE_URL` |
| `pnpm db:studio` | Open Drizzle Studio — a web UI to browse/edit rows in your DB |
| `pnpm dev` / `pnpm start` | Start the API (which opens the `db` connection on boot) |

No Neon connection = migrations fail, but `db:generate` still works (it only reads files + snapshot).

---

## 8. TL;DR workflow

```
Want to change the database?
  1. Edit server/src/db/schema.ts
  2. pnpm db:generate        → new drizzle/*.sql appears (committed to git)
  3. pnpm db:migrate         → applied to Neon (also runs automatically on Render deploy)

Want to query data?
  → In a controller: import { db } from "../db/connection.js", write db.select()...,
    and await it. Never import postgres-js or DATABASE_URL directly.
```
