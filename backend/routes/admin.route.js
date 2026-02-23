import express from "express";
import {
  getUsers,
  getOrders,
  toggleBlockUser,
  getDashboardStats,
} from "../controller/admin.controller.js";
import { auth } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";

const router = express.Router();

// All admin routes require auth + adminOnly
router.use(auth, adminOnly);

router.get("/stats", getDashboardStats);
router.get("/users", getUsers);
router.get("/orders", getOrders);
router.put("/users/:id/block", toggleBlockUser);

export default router;
