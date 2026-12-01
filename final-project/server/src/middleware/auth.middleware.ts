import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt.js";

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

// Lets TypeScript know that authenticated requests may have req.user.
declare global {
	namespace Express {
		interface Request {
			user?: { id: number };
		}
	}
}
