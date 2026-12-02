import type { Request, Response } from "express";
import { count, desc, eq, sql } from "drizzle-orm";
import { db } from "../db/connection.js";
import { games, users } from "../db/schema.js";

// Build the top 5 players ranked mainly by wins.
export async function getLeaderboard(_req: Request, res: Response) {
	// ::int casts keep Postgres `sum()` (numeric) returning a JSON number,
	// matching the number type the client expects.
	const rows = await db
		.select({
			userId: users.id,
			username: users.username,
			wins: sql<number>`sum(case when ${games.result} = 'win' then 1 else 0 end)::int`,
			losses: sql<number>`sum(case when ${games.result} = 'loss' then 1 else 0 end)::int`,
			draws: sql<number>`sum(case when ${games.result} = 'draw' then 1 else 0 end)::int`,
			lastPlayedAt: sql<Date>`max(${games.playedAt})`,
			gameCount: count(games.id),
		})
		.from(games)
		.innerJoin(users, eq(games.userId, users.id))
		.groupBy(users.id, users.username)
		// Tie-breakers after wins: fewer losses, then fewer draws, then earlier last game.
		.orderBy(
			desc(sql`sum(case when ${games.result} = 'win' then 1 else 0 end)::int`),
			sql`sum(case when ${games.result} = 'loss' then 1 else 0 end)::int`,
			sql`sum(case when ${games.result} = 'draw' then 1 else 0 end)::int`,
			sql`max(${games.playedAt})`,
		)
		.limit(5);

	return res.status(200).json(rows);
}
