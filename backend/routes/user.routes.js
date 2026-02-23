// user.routes.js
import { Router } from "express";
import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
} from "../controller/user.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.post("/signup", registerUser);
router.post("/login", loginUser);
router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);

export default router;
