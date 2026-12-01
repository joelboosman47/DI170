import { sql } from "drizzle-orm";
import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

// Accounts that can log in and play.
export const users = sqliteTable("users", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	username: text("username").unique().notNull(),
	email: text("email").unique().notNull(),
	passwordHash: text("password_hash").notNull(), // never store plain passwords
	createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// One row per finished game, linked to the player who played as X.
export const games = sqliteTable("games", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	userId: integer("user_id")
		.notNull()
		.references(() => users.id),
	result: text("result", { enum: ["win", "loss", "draw"] }).notNull(),
	movesCount: integer("moves_count").notNull(),
	durationSeconds: integer("duration_seconds"),
	playedAt: text("played_at").default(sql`CURRENT_TIMESTAMP`),
});
