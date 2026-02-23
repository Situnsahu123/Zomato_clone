import Menu from "../models/menu.model.js";
import Restaurant from "../models/restaurant.model.js";

// ADD MENU ITEM
export const addItem = async (req, res) => {
  try {
    const { restaurantId } = req.body;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }

    const item = await Menu.create(req.body);
    res.status(201).json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET ITEMS BY RESTAURANT
export const getByRestaurant = async (req, res) => {
  try {
    const items = await Menu.find({
      restaurantId: req.params.id,
      isAvailable: true,
    });
    res.json({ success: true, count: items.length, items });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET ALL ITEMS (with optional filters)
export const getAllItems = async (req, res) => {
  try {
    const { category, isVeg, search } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (isVeg !== undefined) filter.isVeg = isVeg === "true";
    if (search) filter.name = { $regex: search, $options: "i" };

    const items = await Menu.find(filter).populate(
      "restaurantId",
      "name address",
    );

    res.json({ success: true, count: items.length, items });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// UPDATE MENU ITEM
export const updateItem = async (req, res) => {
  try {
    const item = await Menu.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }

    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// DELETE MENU ITEM
export const deleteItem = async (req, res) => {
  try {
    const item = await Menu.findByIdAndDelete(req.params.id);

    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }

    res.json({ success: true, message: "Menu item deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
