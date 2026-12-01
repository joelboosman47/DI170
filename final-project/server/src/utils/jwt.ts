import jwt from "jsonwebtoken";
import "dotenv/config";

// What we store inside the login token.
export type AuthTokenPayload = {
	userId: number;
};

const secretFromEnv = process.env.JWT_SECRET;
if (!secretFromEnv) {
	throw new Error("JWT_SECRET is not set");
}
const secret: string = secretFromEnv;

// How long a login stays valid (default: 7 days).
const expiresIn = process.env.JWT_EXPIRES_IN ?? "7d";

// Create a signed token after a successful login/register.
export function signToken(userId: number): string {
	return jwt.sign({ userId }, secret, {
		expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
	});
}

// Check that a token is valid and return the user id inside it.
export function verifyToken(token: string): AuthTokenPayload {
	const decoded = jwt.verify(token, secret) as unknown as AuthTokenPayload;
	return decoded;
}
