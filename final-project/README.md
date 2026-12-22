# Tic-Tac-Toe

Full-stack tic-tac-toe app with accounts, saved game results, a live leaderboard, person & computer opponents, and an admin dashboard.

The Express API and the React client live in one repo. In production, Express serves the built frontend, so both run as a single web service.

**Live app:** [https://tic-tac-toe-x2ti.onrender.com/](https://tic-tac-toe-x2ti.onrender.com/)

The app is hosted on a free Render service. After a period of inactivity the instance shuts down, so the first request may take a minute while it starts.

## Features

- Register and log in with a username, email, and password
- Play as X against a friend, a random computer, or a “smart” (AI) computer
- Save each finished game (result, move count, duration, opponent type)
- View the top 5 players on the game page
- Switch light and dark mode
- Stay signed in with an httpOnly cookie, and get logged out after 5 minutes of inactivity
- Admin dashboard: site-wide stats, search users, promote/demote admins, deactivate accounts

## Stack

| Layer | Choice |
|---|---|
| Frontend | React, TypeScript, Vite, MUI, React Router |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL on [Neon](https://neon.tech), Drizzle ORM, `postgres-js` |
| Auth | bcrypt password hashes, JWT in an httpOnly cookie |
| AI opponent | Server-side Groq chat completion, with a random-move fallback |
| Package manager | pnpm |
| Deploy | Render (see `render.yaml`) |

## Architecture

```
┌──────────────────────┐     HTTPS/JSON      ┌─────────────────────┐
│  React + TS + MUI    │ ──────────────────► │  Express API server │
│  Vite in development │ ◄────────────────── │  serves client/dist │
└──────────────────────┘                     └──────────┬──────────┘
                                                        │
                                                        ▼
                                               ┌─────────────────┐
                                               │ PostgreSQL      │
                                               │ (Neon)          │
                                               └─────────────────┘
```

In development, Vite runs on port 5173 and proxies `/api` and `/health` to Express on port 3000. In production, both share one origin.

## Project structure

```
final-project/
├── client/                 # React app
│   └── src/
│       ├── api/            # fetch helper (always sends cookies)
│       ├── components/     # board, nav, leaderboard, route guards
│       ├── context/        # auth state
│       ├── pages/          # login, register, game, admin
│       └── utils/          # win / draw detection
├── server/                 # Express API
│   ├── drizzle/            # generated SQL migrations
│   ├── src/
│   │   ├── controllers/
│   │   ├── db/             # schema + Neon connection
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── utils/
│   ├── .env.example
│   └── drizzle.config.ts
├── docs/
│   ├── technical-plan.md
│   └── neon-drizzle-guide.md
├── package.json            # root scripts (dev, build, db)
└── render.yaml             # Render blueprint
```

## Prerequisites

- Node.js 22
- pnpm 12 (`npm install -g pnpm@12.25.1`)
- A Neon Postgres database and its connection string
- Optional: a [Groq](https://console.groq.com/) API key so the smart opponent can call the model

## Local setup

This app lives in the `final-project` folder of the [DI170](https://github.com/joelboosman47/DI170) repo.

```bash
git clone https://github.com/joelboosman47/DI170.git
cd DI170/final-project
```

### 1. Configure the server

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

- `DATABASE_URL` — Neon connection string (`sslmode=require`)
- `JWT_SECRET` — long random string, for example `openssl rand -base64 64`
- `GROQ_API_KEY` — needed for smart mode; without it the server falls back to a random move

Keep real secrets out of git. `server/.env` is gitignored.

### 2. Install dependencies

```bash
pnpm --dir client install
pnpm --dir server install
```

### 3. Apply database migrations

```bash
pnpm db:migrate
```

This creates the `users` and `games` tables on Neon.

### 4. Start the app

Use two terminals:

```bash
pnpm dev:server
```

```bash
pnpm dev:client
```

Open [http://localhost:5173](http://localhost:5173). Register an account, then play from `/game`.

Health check: [http://localhost:3000/health](http://localhost:3000/health)

## Environment variables

Defined in `server/.env.example`.

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `development` or `production` (cookie `secure` flag, CORS, error detail) |
| `PORT` | API port (default `3000`; Render sets this) |
| `DATABASE_URL` | Postgres connection string |
| `JWT_SECRET` | Secret used to sign login tokens |
| `JWT_EXPIRES_IN` | Token lifetime (for example `1d`) |
| `CLIENT_ORIGIN` | Vite origin allowed by CORS in development |
| `GROQ_API_KEY` | Groq key for the smart opponent |
| `GROQ_MODEL` | Model id (default `openai/gpt-oss-20b`) |

## Scripts

From the `final-project` root:

| Script | What it does |
|---|---|
| `pnpm dev:server` | Start the API with file watching |
| `pnpm dev:client` | Start the Vite dev server |
| `pnpm db:generate` | Generate a migration from `schema.ts` |
| `pnpm db:migrate` | Apply pending migrations |
| `pnpm db:studio` | Open Drizzle Studio |
| `pnpm build` | Install client/server, build the client, run migrations |
| `pnpm start` | Start the API (and serve `client/dist` when it exists) |

## How to play

1. Register (`/register`) or log in (`/login`). Login uses email and password. Passwords must be at least 8 characters.
2. Open **Game**. You always play as X.
3. Choose an opponent before the first move:
   - **Friend** — two people share the board; O is played locally
   - **Random** — the server picks a random empty cell for O
   - **Smart** — Groq picks a move; if Groq fails or the key is missing, the server falls back to a random move
4. When the game ends, the result is saved and the leaderboard refreshes.
5. Rankings use wins first, then fewer losses, fewer draws, and earlier last game.

## First admin user

New accounts get the `user` role. Promote the first admin in Neon or Drizzle Studio:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

Log out and back in. The **Admin** link appears in the nav. From there you can promote other users.

## API

Cookies are required on protected routes. Send `credentials: 'include'` from a browser, or the `token` cookie from a REST client.

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | No | Uptime check |
| `POST` | `/api/auth/register` | No | Create account and set login cookie |
| `POST` | `/api/auth/login` | No | Sign in and set login cookie |
| `POST` | `/api/auth/logout` | Yes | Clear login cookie |
| `GET` | `/api/users/me` | Yes | Current user profile |
| `POST` | `/api/games` | Yes | Save a finished game |
| `GET` | `/api/games/me` | Yes | Current user’s game history |
| `POST` | `/api/ai/move` | Yes | Computer move (`mode`: `random` or `smart`) |
| `GET` | `/api/leaderboard` | No | Top 5 players |
| `GET` | `/api/admin/users` | Admin | List users (`?search=` optional) |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Set `user` or `admin` |
| `PATCH` | `/api/admin/users/:id/active` | Admin | Activate or deactivate a user |
| `GET` | `/api/admin/stats` | Admin | Totals for users and game results |

## Production build

After `server/.env` is set:

```bash
pnpm --dir client build
pnpm start
```

Then open [http://localhost:3000](http://localhost:3000). Express serves the React app and handles client-side routes.

## Deploy on Render

`render.yaml` describes a single free web service in Frankfurt. The service root is `final-project`.

1. Create a Neon database.
2. Create a Render Blueprint from this repo, or a Web Service with:
   - **Build command:** `npm install -g pnpm@12.25.1 && pnpm run build`
   - **Start command:** `pnpm start`
   - **Health check:** `/health`
3. Set environment variables in the Render dashboard:
   - `NODE_ENV=production`
   - `DATABASE_URL` — Neon connection string (required before the first deploy; the build runs migrations)
   - `JWT_SECRET` — long random string
   - `JWT_EXPIRES_IN=1d`
   - `GROQ_API_KEY` and `GROQ_MODEL` if you want smart mode in production

The database lives on Neon so data survives Render free-plan restarts. The live service is at [https://tic-tac-toe-x2ti.onrender.com/](https://tic-tac-toe-x2ti.onrender.com/). Free Render services shut down after inactivity, so wait for the instance to start if the first visit is slow.

## Further reading

- [Technical plan](docs/technical-plan.md) — original architecture and milestones
- [Neon + Drizzle guide](docs/neon-drizzle-guide.md) — how the database pieces fit together

## License

ISC (see `server/package.json`).
