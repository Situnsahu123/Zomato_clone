import express from "express";
import {
  addToCart,
  getCart,
  removeFromCart,
  updateQuantity,
  clearCart,
} from "../controller/cart.controller.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, getCart);
router.post("/", auth, addToCart);
router.put("/:menuId", auth, updateQuantity);
router.delete("/clear", auth, clearCart);
router.delete("/:menuId", auth, removeFromCart);

export default router;
