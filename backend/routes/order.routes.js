import express from "express";
import {
  createOrder,
  getUserOrders,
  getOrderById,
  updateStatus,
  cancelOrder,
} from "../controller/order.controller.js";
import { auth } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";

const router = express.Router();

router.post("/", auth, createOrder);
router.get("/my", auth, getUserOrders);
router.get("/:id", auth, getOrderById);
router.put("/:id/cancel", auth, cancelOrder);
router.put("/:id/status", auth, adminOnly, updateStatus); // admin only

export default router;
