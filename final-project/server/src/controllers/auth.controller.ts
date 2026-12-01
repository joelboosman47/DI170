import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import Database from "better-sqlite3";
import { createInsertSchema } from "drizzle-zod";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/connection.js";
import { users } from "../db/schema.js";
import { signToken } from "../utils/jwt.js";

// Detect "username/email already exists" database errors.
function isUniqueConstraintError(error: unknown): boolean {
	return (
		error instanceof Database.SqliteError &&
		error.code === "SQLITE_CONSTRAINT_UNIQUE"
	);
}

// What register and login expect in the request body.
const registerBody = createInsertSchema(users)
	.omit({ id: true, passwordHash: true, createdAt: true })
	.extend({ password: z.string().min(8) });

const loginBody = z.object({
	email: z.email(),
	password: z.string().min(1),
});

// Create a new account, hash the password, and set a login cookie.
export async function register(req: Request, res: Response) {
	const parsed = registerBody.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({ error: "Invalid input" });
	}

	const { username, password } = parsed.data;
	const email = parsed.data.email.trim().toLowerCase();
	const passwordHash = await bcrypt.hash(password, 10);

	try {
		const user = db
			.insert(users)
			.values({ username, email, passwordHash })
			.returning()
			.get();

		// Store a signed login token in an httpOnly cookie (JS cannot read it).
		res.cookie("token", signToken(user.id), {
			httpOnly: true,
			sameSite: "lax",
			secure: process.env.NODE_ENV === "production",
			path: "/",
		});

		return res.status(201).json({
			id: user.id,
			username: user.username,
			email: user.email,
		});
	} catch (error) {
		if (isUniqueConstraintError(error)) {
			return res.status(409).json({
				error: "Username or email already taken",
			});
		}
		throw error;
	}
}

// Check email/password, then set the same login cookie as register.
export async function login(req: Request, res: Response) {
	const parsed = loginBody.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({ error: "Invalid input" });
	}

	const { password } = parsed.data;
	const email = parsed.data.email.trim().toLowerCase();
	const user = db.select().from(users).where(eq(users.email, email)).get();

	const passwordMatches =
		user !== undefined && (await bcrypt.compare(password, user.passwordHash));

	// Same message whether the email is missing or the password is wrong.
	if (!user || !passwordMatches) {
		return res.status(401).json({ error: "Invalid email or password" });
	}

	res.cookie("token", signToken(user.id), {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		path: "/",
	});

	return res.status(200).json({
		id: user.id,
		username: user.username,
		email: user.email,
	});
}

// Clear the login cookie so the browser is no longer signed in.
export function logout(_req: Request, res: Response) {
	res.clearCookie("token", {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		path: "/",
	});

	return res.status(200).json({ message: "Logged out" });
}

// Return the profile for whoever the cookie says is logged in.
export function me(req: Request, res: Response) {
	const userId = req.user?.id;
	if (userId === undefined) {
		return res.status(401).json({ error: "Not logged in" });
	}

	const user = db.select().from(users).where(eq(users.id, userId)).get();
	if (!user) {
		return res.status(401).json({ error: "Not logged in" });
	}

	return res.status(200).json({
		id: user.id,
		username: user.username,
		email: user.email,
	});
}
