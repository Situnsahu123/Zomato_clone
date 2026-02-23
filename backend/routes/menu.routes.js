import express from "express";
import {
  addItem,
  getAllItems,
  getByRestaurant,
  updateItem,
  deleteItem,
} from "../controller/menu.controller.js";
import { auth } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";

const router = express.Router();

router.get("/", getAllItems); // GET /api/menu?category=Pizza&isVeg=true
router.get("/restaurant/:id", getByRestaurant); // GET /api/menu/restaurant/:id
router.post("/", auth, adminOnly, addItem);
router.put("/:id", auth, adminOnly, updateItem);
router.delete("/:id", auth, adminOnly, deleteItem);

export default router;
