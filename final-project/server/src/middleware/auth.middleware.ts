import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt.js";
import { eq } from "drizzle-orm";
import { db } from "../db/connection.js";
import { users } from "../db/schema.js";

// Blocks the request unless the browser sent a valid login cookie.
// If valid, attaches the user id to req.user for the route handlers.
export function requireAuth(req: Request, res: Response, next: NextFunction) {
	const token = req.cookies?.token;

	if (typeof token !== "string") {
		return res.status(401).json({ error: "Not logged in" });
	}

	try {
		const payload = verifyToken(token);
		req.user = { id: payload.userId };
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
