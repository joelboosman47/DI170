import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Tells Drizzle Kit where the schema lives and which Postgres database
// to migrate. DATABASE_URL is the Neon connection string in production;
// the fallback is the local Docker Postgres (server/docker-compose.yml),
// so `drizzle-kit generate` still works without a DB configured.
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/tic_tac_toe",
  },
});
