const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const { getStripe } = require("../config/stripe");
const calcPrices = require("../utils/calcPrices");
const asyncHandler = require("../utils/asyncHandler");

// POST /api/orders  (creates order + Stripe PaymentIntent)
exports.createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod = "stripe" } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product"
  );
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  // Validate stock
  for (const item of cart.items) {
    if (!item.product || item.product.stock < item.qty) {
      return res
        .status(400)
        .json({ message: `Insufficient stock for ${item.product?.title}` });
    }
  }

  // Build order items with snapshot price
  const orderItems = cart.items.map((i) => ({
    product: i.product._id,
    title: i.product.title,
    image: i.product.images?.[0],
    qty: i.qty,
    price: +(
      i.product.price *
      (1 - (i.product.discountPercent || 0) / 100)
    ).toFixed(2),
  }));

  let couponDoc = null;
  if (cart.couponCode) {
    couponDoc = await Coupon.findOne({
      code: cart.couponCode,
      isActive: true,
    });
    if (couponDoc) {
      couponDoc.usedCount += 1;
      await couponDoc.save();
    }
  }

  const totals = calcPrices({
    items: orderItems.map((i) => ({ price: i.price, qty: i.qty })),
    coupon: couponDoc,
  });

  // Create order
  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice: totals.itemsPrice,
    taxPrice: totals.taxPrice,
    shippingPrice: totals.shippingPrice,
    discountAmount: totals.discountAmount,
    discountCode: couponDoc?.code,
    totalPrice: totals.totalPrice,
  });

  // Decrement stock
  for (const item of cart.items) {
    item.product.stock -= item.qty;
    await item.product.save();
  }

  // Clear cart
  cart.items = [];
  cart.couponCode = null;
  await cart.save();

  // Create Stripe PaymentIntent if Stripe
  let clientSecret = null;
  if (paymentMethod === "stripe") {
    const stripe = getStripe();
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(totals.totalPrice * 100),
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
    });
    order.paymentResult = { id: intent.id, status: intent.status };
    await order.save();
    clientSecret = intent.client_secret;
  }

  res.status(201).json({ order, clientSecret });
});

// GET /api/orders/mine
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort("-createdAt");
  res.json(orders);
});

// GET /api/orders/:id
exports.getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email"
  );
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ message: "Not authorized" });
  }
  res.json(order);
});

// POST /api/orders/:id/pay  (confirm payment from client after Stripe success)
exports.markAsPaid = asyncHandler(async (req, res) => {
  const { paymentIntentId, status, email } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });

  order.isPaid = true;
  order.paidAt = Date.now();
  order.status = "processing";
  order.paymentResult = {
    id: paymentIntentId,
    status: status || "succeeded",
    update_time: new Date().toISOString(),
    email_address: email,
  };
  const updated = await order.save();
  res.json(updated);
});

// GET /api/orders  (admin)
exports.getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .populate("user", "name email")
    .sort("-createdAt");
  res.json(orders);
});

// PATCH /api/orders/:id/status  (admin)
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  order.status = status;
  if (status === "delivered") {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }
  await order.save();
  res.json(order);
});

// Stripe webhook (raw body required, mounted in app.js)
exports.stripeWebhook = asyncHandler(async (req, res) => {
  const stripe = getStripe();
  const sig = req.headers["stripe-signature"];
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    const orderId = intent.metadata?.orderId;
    if (orderId) {
      await Order.findByIdAndUpdate(orderId, {
        isPaid: true,
        paidAt: new Date(),
        status: "processing",
        "paymentResult.id": intent.id,
        "paymentResult.status": intent.status,
      });
    }
  }

  res.json({ received: true });
});
