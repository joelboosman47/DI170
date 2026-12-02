import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

// Database URL comes from .env / Render env vars.
// Local dev: the Docker Postgres in server/docker-compose.yml
//   postgresql://postgres:postgres@localhost:5432/tic_tac_toe
// Production: the Neon connection string (Render sets DATABASE_URL).
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
	throw new Error(
		"DATABASE_URL is not set. Copy server/.env.example to server/.env and set it (Neon connection string in production, local Docker Postgres in development).",
	);
}

// prepare: false is required for Neon pooled connections (PgBouncer in
// transaction mode does not support prepared statements) and is harmless
// for a direct connection, local Docker Postgres, or Neon direct URLs.
const client = postgres(connectionString, { prepare: false });

// Shared database client used by controllers.
export const db = drizzle({ client, schema });
