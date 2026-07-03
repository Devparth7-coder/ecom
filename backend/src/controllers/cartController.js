const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const calcPrices = require("../utils/calcPrices");
const asyncHandler = require("../utils/asyncHandler");

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

async function buildCartResponse(cart) {
  await cart.populate("items.product", "title price images stock discountPercent");
  // Filter out items whose product was deleted
  cart.items = cart.items.filter((i) => i.product);
  await cart.save();

  const detailed = cart.items.map((i) => ({
    productId: i.product._id,
    title: i.product.title,
    image: i.product.images?.[0],
    price: i.product.price,
    discountPercent: i.product.discountPercent || 0,
    finalPrice: +(
      i.product.price *
      (1 - (i.product.discountPercent || 0) / 100)
    ).toFixed(2),
    qty: i.qty,
    stock: i.product.stock,
    lineTotal: +(
      i.product.price *
      (1 - (i.product.discountPercent || 0) / 100) *
      i.qty
    ).toFixed(2),
  }));

  let couponDoc = null;
  if (cart.couponCode) {
    couponDoc = await Coupon.findOne({
      code: cart.couponCode,
      isActive: true,
    });
  }

  const totals = calcPrices({
    items: detailed.map((d) => ({ price: d.finalPrice, qty: d.qty })),
    coupon: couponDoc,
  });

  return { items: detailed, coupon: couponDoc?.code || null, totals };
}

// GET /api/cart
exports.getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json(await buildCartResponse(cart));
});

// POST /api/cart
exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: "Product not found" });
  if (product.stock < qty) {
    return res.status(400).json({ message: "Insufficient stock" });
  }
  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find(
    (i) => i.product.toString() === productId
  );
  if (existing) {
    existing.qty = Math.min(existing.qty + qty, product.stock, 99);
  } else {
    cart.items.push({ product: productId, qty: Math.min(qty, 99) });
  }
  await cart.save();
  res.status(201).json(await buildCartResponse(cart));
});

// PATCH /api/cart/:productId
exports.updateCartItem = asyncHandler(async (req, res) => {
  const { qty } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find(
    (i) => i.product.toString() === req.params.productId
  );
  if (!item) return res.status(404).json({ message: "Item not in cart" });
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: "Product gone" });
  if (qty > product.stock) {
    return res.status(400).json({ message: "Exceeds available stock" });
  }
  item.qty = qty;
  await cart.save();
  res.json(await buildCartResponse(cart));
});

// DELETE /api/cart/:productId
exports.removeFromCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter(
    (i) => i.product.toString() !== req.params.productId
  );
  await cart.save();
  res.json(await buildCartResponse(cart));
});

// DELETE /api/cart
exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.couponCode = null;
  await cart.save();
  res.json(await buildCartResponse(cart));
});

// POST /api/cart/coupon
exports.applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
  });
  if (!coupon) {
    return res.status(404).json({ message: "Coupon not found" });
  }
  if (coupon.expiresAt < new Date()) {
    return res.status(400).json({ message: "Coupon expired" });
  }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return res.status(400).json({ message: "Coupon usage limit reached" });
  }
  const cart = await getOrCreateCart(req.user._id);
  cart.couponCode = coupon.code;
  await cart.save();
  res.json(await buildCartResponse(cart));
});

// DELETE /api/cart/coupon
exports.removeCoupon = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.couponCode = null;
  await cart.save();
  res.json(await buildCartResponse(cart));
});
