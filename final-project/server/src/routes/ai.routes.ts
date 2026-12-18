import { Router } from "express";
import { getAiMove } from "../controllers/ai.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router: Router = Router();

// Let the AI opponent make a move
router.post("/move", requireAuth, getAiMove);

export default router;
