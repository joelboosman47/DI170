import {
	boolean,
	integer,
	pgTable,
	serial,
	text,
	timestamp,
} from "drizzle-orm/pg-core";

// Accounts that can log in and play.
export const users = pgTable("users", {
	id: serial("id").primaryKey(),
	username: text("username").unique().notNull(),
	email: text("email").unique().notNull(),
	passwordHash: text("password_hash").notNull(), // never store plain passwords
	role: text("role", { enum: ["user", "admin"] })
		.notNull()
		.default("user"),
	// Soft-disable: deactivated users stay in the DB but can't log in.
	isActive: boolean("is_active").notNull().default(true),
	createdAt: timestamp("created_at").defaultNow(),
});

// One row per finished game, linked to the player who played as X.
export const games = pgTable("games", {
	id: serial("id").primaryKey(),
	userId: integer("user_id")
		.notNull()
		.references(() => users.id),
	result: text("result", { enum: ["win", "loss", "draw"] }).notNull(),
	opponentType: text("opponent_type", { enum: ["human", "ai"] })
		.notNull()
		.default("human"),
	movesCount: integer("moves_count").notNull(),
	durationSeconds: integer("duration_seconds"),
	playedAt: timestamp("played_at").defaultNow(),
});
