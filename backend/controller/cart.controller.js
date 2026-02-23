import Cart from "../models/cart.model.js";
import Menu from "../models/menu.model.js";

// ADD ITEM TO CART
export const addToCart = async (req, res) => {
  try {
    const { menuId, quantity = 1 } = req.body;

    if (!menuId) {
      return res
        .status(400)
        .json({ success: false, message: "menuId is required" });
    }

    // Fetch real menu item to ensure accuracy (don't trust client-sent price/name)
    const menuItem = await Menu.findById(menuId);
    if (!menuItem) {
      return res
        .status(404)
        .json({ success: false, message: "Menu item not found" });
    }
    if (!menuItem.isAvailable) {
      return res
        .status(400)
        .json({ success: false, message: "Item is currently unavailable" });
    }

    let cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      cart = new Cart({ userId: req.user.id, items: [], totalPrice: 0 });
    }

    const existingItem = cart.items.find((i) => i.menuId.toString() === menuId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        menuId,
        name: menuItem.name,
        price: menuItem.price,
        image: menuItem.image,
        quantity,
      });
    }

    cart.totalPrice = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    await cart.save();
    res.json({ success: true, cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET CART
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.json({ success: true, cart: { items: [], totalPrice: 0 } });
    }
    res.json({ success: true, cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// REMOVE SINGLE ITEM FROM CART
export const removeFromCart = async (req, res) => {
  try {
    const { menuId } = req.params;
    const cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    cart.items = cart.items.filter((i) => i.menuId.toString() !== menuId);
    cart.totalPrice = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    await cart.save();
    res.json({ success: true, cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE ITEM QUANTITY
export const updateQuantity = async (req, res) => {
  try {
    const { menuId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res
        .status(400)
        .json({ success: false, message: "Quantity must be at least 1" });
    }

    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    const item = cart.items.find((i) => i.menuId.toString() === menuId);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not in cart" });
    }

    item.quantity = quantity;
    cart.totalPrice = cart.items.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0,
    );

    await cart.save();
    res.json({ success: true, cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// CLEAR CART
export const clearCart = async (req, res) => {
  try {
    await Cart.deleteOne({ userId: req.user.id });
    res.json({ success: true, message: "Cart cleared" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
