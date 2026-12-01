import { Router } from "express";
import { login, logout, register } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router: Router = Router();

// Public: create account / sign in
router.post("/register", register);
router.post("/login", login);

// Must already be logged in to log out
router.post("/logout", requireAuth, logout);

export default router;
