import "dotenv/config";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import usersRoutes from "./routes/users.routes.js";
import gamesRoutes from "./routes/games.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { errorHandler, notFound } from "./middleware/error.middleware.js";

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === "production";

// In development the React app runs on a different port, so we allow
// browser requests from that origin and include cookies.
// In production both apps share the same origin, so CORS is not needed.
if (!isProd) {
	app.use(
		cors({
			origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
			credentials: true,
		}),
	);
}

// Read JSON bodies from requests (login, register, save game, etc.).
app.use(express.json());
// Read cookies so we can check the login session.
app.use(cookieParser());

// API route groups
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/games", gamesRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/admin", adminRoutes);

// Simple uptime check (useful for deploy health probes).
app.get("/health", (_req, res) => {
	res.status(200).json({ status: "OK" });
});

// Unknown /api paths return JSON 404 — not the React HTML page.
app.use("/api", notFound);

// Folder where the built React app lives after `pnpm build`.
const clientDist = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	"../../client/dist",
);

if (existsSync(clientDist)) {
	// Serve the built frontend files (JS, CSS, images).
	app.use(express.static(clientDist));

	// For any other page URL, send index.html so React Router can show the right screen.
	app.get("/{*splat}", (_req, res) => {
		res.sendFile(path.join(clientDist, "index.html"));
	});
} else if (isProd) {
	// Production should always have a client build; warn if it is missing.
	console.warn(
		`Client build not found at ${clientDist}. Run the client build before starting in production.`,
	);
}

// Catch anything else that did not match a route, then format errors.
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
});
