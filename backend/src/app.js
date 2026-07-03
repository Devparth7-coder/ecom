const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const { notFound, errorHandler } = require("./middleware/error");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { stripeWebhook } = require("./controllers/orderController");

const app = express();

// Stripe webhook needs the raw body — must come BEFORE express.json()
app.post(
  "/api/orders/webhook/stripe",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

// Health
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", uptime: process.uptime() })
);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

// Serve frontend build (production)
const clientBuild = path.join(__dirname, "../../frontend/build");
app.use(express.static(clientBuild));
app.get("*", (req, res, next) => {
  if (req.originalUrl.startsWith("/api/")) return next();
  res.sendFile(path.join(clientBuild, "index.html"), (err) => {
    if (err) res.status(404).json({ message: "Frontend not built" });
  });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
