import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Tells Drizzle Kit where the schema lives and which SQLite file to update.
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: process.env.SQLITE_PATH ?? "./sqlite.db",
  },
});
