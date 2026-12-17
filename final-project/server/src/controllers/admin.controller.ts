import type { Request, Response } from "express";
import { count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/connection.js";
import { games, users } from "../db/schema.js";

// List accounts (+ game counts). Optional ?search= filters username/email.
// leftJoin so users with 0 games still show up (innerJoin would hide them).
export async function listUsers(req: Request, res: Response) {
	const rawSearch =
		typeof req.query.search === "string" ? req.query.search.trim() : "";
	// Escape % and _ so they are literal characters in ILIKE, not wildcards.
	const escaped = rawSearch.replace(/[%_]/g, (ch) => `\\${ch}`);
	const searchFilter =
		escaped.length > 0
			? or(
					ilike(users.username, `%${escaped}%`),
					ilike(users.email, `%${escaped}%`),
				)
			: undefined;

	const rows = await db
		.select({
			id: users.id,
			username: users.username,
			email: users.email,
			role: users.role,
			isActive: users.isActive,
			createdAt: users.createdAt,
			gameCount: count(games.id),
			// never select passwordHash here
		})
		.from(users)
		.leftJoin(games, eq(games.userId, users.id))
		.where(searchFilter)
		.groupBy(
			users.id,
			users.username,
			users.email,
			users.role,
			users.isActive,
			users.createdAt,
		)
		.orderBy(desc(users.createdAt));

	return res.status(200).json(rows);
}

const updateRoleBody = z.object({ role: z.enum(["admin", "user"]) });

// PATCH /api/admin/users/:id/role — promote or demote.
// You can't change your own role; since only admins call this, that also
// means you can't remove the last admin by demoting yourself.
export async function updateUserRole(req: Request, res: Response) {
	const parsed = updateRoleBody.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({ error: "Invalid input" });
	}
	const { role } = parsed.data;

	const targetId = Number(req.params.id);
	if (Number.isNaN(targetId)) {
		return res.status(400).json({ error: "Invalid input" });
	}

	const actorId = req.user?.id;
	if (actorId === undefined) {
		// shouldn't happen after requireAuth
		return res.status(401).json({ error: "An error occured" });
	}
	if (targetId === actorId) {
		return res.status(400).json({ error: "You cannot change your own role" });
	}

	const [target] = await db
		.select({ role: users.role, id: users.id })
		.from(users)
		.where(eq(users.id, targetId));

	if (!target) {
		return res.status(404).json({ error: "Target doesn't exist" });
	}

	const [updated] = await db
		.update(users)
		.set({ role })
		.where(eq(users.id, targetId))
		.returning({
			id: users.id,
			username: users.username,
			email: users.email,
			role: users.role,
			isActive: users.isActive,
		});
	if (!updated) {
		return res.status(404).json({ error: "Target doesn't exist" });
	}

	return res.status(200).json(updated);
}

const updateActiveBody = z.object({ isActive: z.boolean() });

// PATCH /api/admin/users/:id/active — soft activate / deactivate.
// Deactivated users can't log in; existing sessions fail requireAuth too.
export async function updateUserActive(req: Request, res: Response) {
	const parsed = updateActiveBody.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({ error: "Invalid input" });
	}
	const { isActive } = parsed.data;

	const targetId = Number(req.params.id);
	if (Number.isNaN(targetId)) {
		return res.status(400).json({ error: "Invalid input" });
	}

	const actorId = req.user?.id;
	if (actorId === undefined) {
		return res.status(401).json({ error: "An error occured" });
	}
	// Don't lock yourself out of the admin panel
	if (targetId === actorId) {
		return res
			.status(400)
			.json({ error: "You cannot deactivate your own account" });
	}

	const [updated] = await db
		.update(users)
		.set({ isActive })
		.where(eq(users.id, targetId))
		.returning({
			id: users.id,
			username: users.username,
			email: users.email,
			role: users.role,
			isActive: users.isActive,
		});

	if (!updated) {
		return res.status(404).json({ error: "Target doesn't exist" });
	}

	return res.status(200).json(updated);
}

// Site-wide numbers for the admin dashboard cards.
export async function listStats(_req: Request, res: Response) {
	const [userRow] = await db.select({ totalUsers: count() }).from(users);

	// Same CASE/sum pattern as the leaderboard, but over the whole games table
	const [gameRow] = await db
		.select({
			totalGames: count(),
			wins: sql<number>`sum(case when ${games.result} = 'win' then 1 else 0 end)::int`,
			losses: sql<number>`sum(case when ${games.result} = 'loss' then 1 else 0 end)::int`,
			draws: sql<number>`sum(case when ${games.result} = 'draw' then 1 else 0 end)::int`,
		})
		.from(games);

	// sum() is null when there are no rows — send 0s to the client instead
	return res.status(200).json({
		totalUsers: Number(userRow?.totalUsers ?? 0),
		totalGames: Number(gameRow?.totalGames ?? 0),
		wins: Number(gameRow?.wins ?? 0),
		losses: Number(gameRow?.losses ?? 0),
		draws: Number(gameRow?.draws ?? 0),
	});
}
