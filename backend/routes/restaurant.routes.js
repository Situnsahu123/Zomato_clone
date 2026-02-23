import express from "express";
import {
  createRestaurant,
  getRestaurants,
  getRestaurantById,
  updateRestaurant,
  deleteRestaurant,
} from "../controller/restaurant.controller.js";
import { auth } from "../middleware/auth.js";
import { adminOnly } from "../middleware/admin.js";

const router = express.Router();

router.get("/", getRestaurants);
router.get("/:id", getRestaurantById);
router.post("/", auth, adminOnly, createRestaurant);
router.put("/:id", auth, adminOnly, updateRestaurant);
router.delete("/:id", auth, adminOnly, deleteRestaurant);

export default router;
