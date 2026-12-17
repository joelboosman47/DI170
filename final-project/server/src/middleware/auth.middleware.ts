import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt.js";
import { eq } from "drizzle-orm";
import { db } from "../db/connection.js";
import { users } from "../db/schema.js";

// Blocks the request unless the browser sent a valid login cookie.
// Also rejects deactivated accounts so an admin disable kicks in immediately
// (not only on the next login).
export async function requireAuth(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	const token = req.cookies?.token;

	if (typeof token !== "string") {
		return res.status(401).json({ error: "Not logged in" });
	}

	try {
		const payload = verifyToken(token);
		const [user] = await db
			.select({ id: users.id, isActive: users.isActive })
			.from(users)
			.where(eq(users.id, payload.userId));

		if (!user) {
			return res.status(401).json({ error: "Not logged in" });
		}
		if (!user.isActive) {
			return res.status(403).json({ error: "Account is deactivated" });
		}

		req.user = { id: user.id };
		next();
	} catch {
		return res.status(401).json({ error: "Not logged in" });
	}
}

// Must run AFTER requireAuth (needs req.user.id).
// Reads role from the DB so a demote takes effect without waiting for JWT expiry.
export async function requireAdmin(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	const userId = req.user?.id;

	if (userId === undefined) {
		return res.status(401).json({ error: "Not logged in" });
	}

	const [user] = await db
		.select({ role: users.role })
		.from(users)
		.where(eq(users.id, userId));

	if (!user) {
		return res.status(401).json({ error: "Not logged in" });
	}

	// 403 = logged in, but not allowed (different from 401)
	if (user.role !== "admin") {
		return res.status(403).json({ error: "Admin access required" });
	}

	next();
}

// Lets TypeScript know that authenticated requests may have req.user.
declare global {
	namespace Express {
		interface Request {
			user?: { id: number };
		}
	}
}
