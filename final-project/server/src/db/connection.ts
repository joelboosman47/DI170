import "dotenv/config";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";

// Open the SQLite database file (path comes from .env, or defaults to ./sqlite.db).
const sqlite = new Database(process.env.SQLITE_PATH ?? "./sqlite.db");

// Keep related rows consistent (e.g. a game must belong to a real user).
sqlite.pragma("foreign_keys = ON");

// Shared database client used by controllers.
export const db = drizzle({ client: sqlite, schema });
