import User from "../models/user.model.js";

export const adminOnly = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (user.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Admin access only" });
    }

    if (user.isBlocked) {
      return res
        .status(403)
        .json({ success: false, message: "Account is blocked" });
    }

    next();
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
