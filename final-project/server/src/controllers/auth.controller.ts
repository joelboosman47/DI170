import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import { createInsertSchema } from "drizzle-zod";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/connection.js";
import { users } from "../db/schema.js";
import { signToken } from "../utils/jwt.js";

// Detect "username/email already exists" database errors.
// Postgres reports constraint violations with SQLSTATE code 23505
// (unique_violation). Drizzle wraps the postgres-js PostgresError in a
// DrizzleQueryError, so the code lives on `error.cause`, not `error`.
function isUniqueConstraintError(error: unknown): boolean {
	if (typeof error !== "object" || error === null) {
		return false;
	}
	const code = (error as { code?: unknown }).code;
	if (code === "23505") {
		return true;
	}
	const cause = (error as { cause?: unknown }).cause;
	return (
		typeof cause === "object" &&
		cause !== null &&
		(cause as { code?: unknown }).code === "23505"
	);
}

// What register and login expect in the request body.
const registerBody = createInsertSchema(users)
	.omit({
		id: true,
		passwordHash: true,
		createdAt: true,
		role: true,
		isActive: true,
	})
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
		const [user] = await db
			.insert(users)
			.values({ username, email, passwordHash })
			.returning();

		if (!user) {
			throw new Error("Failed to create user");
		}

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
			role: user.role,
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
	const [user] = await db.select().from(users).where(eq(users.email, email));

	const passwordMatches =
		user !== undefined && (await bcrypt.compare(password, user.passwordHash));

	// Same message whether the email is missing or the password is wrong.
	if (!user || !passwordMatches) {
		return res.status(401).json({ error: "Invalid email or password" });
	}

	// Soft-deactivated accounts can't sign in (row still exists for admins).
	if (!user.isActive) {
		return res.status(403).json({ error: "Account is deactivated" });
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
		role: user.role,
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
export async function me(req: Request, res: Response) {
	const userId = req.user?.id;
	if (userId === undefined) {
		return res.status(401).json({ error: "Not logged in" });
	}

	const [user] = await db.select().from(users).where(eq(users.id, userId));
	if (!user) {
		return res.status(401).json({ error: "Not logged in" });
	}

	return res.status(200).json({
		id: user.id,
		username: user.username,
		email: user.email,
		role: user.role,
	});
}
