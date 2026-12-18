import type { Request, Response } from "express";
import { createInsertSchema } from "drizzle-zod";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/connection.js";
import { games } from "../db/schema.js";

// Expected body when saving a finished game.
const createGameBody = createInsertSchema(games)
	.omit({ id: true, userId: true, playedAt: true })
	.extend({
		result: z.enum(["win", "loss", "draw"]),
		opponentType: z.enum(["human", "ai"]),
		movesCount: z.number().int().positive(),
		durationSeconds: z.number().int().positive().optional(),
	});

// Save one completed game for the logged-in player.
export async function createGame(req: Request, res: Response) {
	const userId = req.user?.id;
	if (userId === undefined) {
		return res.status(401).json({ error: "Not logged in" });
	}

	const parsed = createGameBody.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({ error: "Invalid input" });
	}

	const { result, opponentType, movesCount, durationSeconds } = parsed.data;

	const [game] = await db
		.insert(games)
		.values({
			userId,
			result,
			opponentType,
			movesCount,
			durationSeconds,
		})
		.returning();

	if (!game) {
		throw new Error("Failed to save game");
	}

	return res.status(201).json(game);
}

// Return this player's game history, newest first.
export async function listMyGames(req: Request, res: Response) {
	const userId = req.user?.id;
	if (userId === undefined) {
		return res.status(401).json({ error: "Not logged in" });
	}

	const rows = await db
		.select()
		.from(games)
		.where(eq(games.userId, userId))
		.orderBy(desc(games.playedAt));

	return res.status(200).json(rows);
}
