import User from "../models/user.model.js";
import Order from "../models/order.model.js";
import Restaurant from "../models/restaurant.model.js";

// GET ALL USERS
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET ALL ORDERS
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email")
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// BLOCK / UNBLOCK USER
export const toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (user.role === "admin") {
      return res
        .status(400)
        .json({ success: false, message: "Cannot block an admin" });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isBlocked ? "blocked" : "unblocked"} successfully`,
      user,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// DASHBOARD STATS
export const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalOrders, totalRestaurants, recentOrders] =
      await Promise.all([
        User.countDocuments({ role: "user" }),
        Order.countDocuments(),
        Restaurant.countDocuments(),
        Order.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("userId", "name"),
      ]);

    const revenue = await Order.aggregate([
      { $match: { status: "Delivered" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalOrders,
        totalRestaurants,
        totalRevenue: revenue[0]?.total || 0,
        recentOrders,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
