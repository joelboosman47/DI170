import { Router } from "express";
import { createGame, listMyGames } from "../controllers/games.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router: Router = Router();

// Save a finished game for the logged-in player.
router.post("/", requireAuth, createGame);

// List that player's past games (newest first).
router.get("/me", requireAuth, listMyGames);

export default router;
