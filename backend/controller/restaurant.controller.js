import Restaurant from "../models/restaurant.model.js";

// CREATE RESTAURANT
export const createRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.create(req.body);
    res
      .status(201)
      .json({ success: true, message: "Restaurant created", restaurant });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET ALL RESTAURANTS (with search & filter)
export const getRestaurants = async (req, res) => {
  try {
    const { search, cuisine, isOpen } = req.query;
    const filter = {};

    if (search) filter.name = { $regex: search, $options: "i" };
    if (cuisine) filter.cuisine = { $in: [cuisine] };
    if (isOpen !== undefined) filter.isOpen = isOpen === "true";

    const restaurants = await Restaurant.find(filter).sort({ rating: -1 });
    res.json({ success: true, count: restaurants.length, restaurants });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET SINGLE RESTAURANT
export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }

    res.json({ success: true, restaurant });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// UPDATE RESTAURANT
export const updateRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }

    res.json({ success: true, message: "Restaurant updated", restaurant });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// DELETE RESTAURANT
export const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);

    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, message: "Restaurant not found" });
    }

    res.json({ success: true, message: "Restaurant deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
