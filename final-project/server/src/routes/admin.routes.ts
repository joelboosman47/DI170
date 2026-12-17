import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware.js";
import {
	listUsers,
	updateUserRole,
	updateUserActive,
	listStats,
} from "../controllers/admin.controller.js";

const router: Router = Router();

// Protect everything under /api/admin in one place (order: auth, then admin).
router.use(requireAuth, requireAdmin);

router.get("/users", listUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/active", updateUserActive);
router.get("/stats", listStats);

export default router;
