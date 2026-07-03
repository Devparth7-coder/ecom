const mongoose = require("mongoose");

/**
 * Persistent cart (one per user). Guests use a cookie/local cart on the client.
 * The /api/cart endpoints upsert by userId.
 */
const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        qty: { type: Number, required: true, min: 1, default: 1 },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    couponCode: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cart", cartSchema);
