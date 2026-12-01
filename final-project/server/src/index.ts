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
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import { errorHandler, notFound } from "./middleware/error.middleware.js";

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === "production";

// Dev: Vite (:5173) is a different origin, so CORS is required.
// Prod: Express serves the React build from the same origin — no CORS needed.
if (!isProd) {
	app.use(
		cors({
			origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
			credentials: true,
		}),
	);
}

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/games", gamesRoutes);
app.use("/api/leaderboard", leaderboardRoutes);

app.get("/health", (_req, res) => {
	res.status(200).json({ status: "OK" });
});

// Unknown /api/* paths stay JSON 404s (don't fall through to the SPA).
app.use("/api", notFound);

const clientDist = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	"../../client/dist",
);

if (existsSync(clientDist)) {
	app.use(express.static(clientDist));

	// SPA fallback so React Router handles client-side routes on refresh.
	app.get("/{*splat}", (_req, res) => {
		res.sendFile(path.join(clientDist, "index.html"));
	});
} else if (isProd) {
	console.warn(
		`Client build not found at ${clientDist}. Run the client build before starting in production.`,
	);
}

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
});
