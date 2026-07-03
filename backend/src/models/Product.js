const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: "text" },
    description: { type: String, required: true, index: "text" },
    brand: { type: String, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        "electronics",
        "fashion",
        "home",
        "books",
        "sports",
        "beauty",
        "toys",
        "grocery",
      ],
      index: true,
    },
    price: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    images: [{ type: String }],
    thumbnail: { type: String },
    ratings: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    reviews: [reviewSchema],
    isActive: { type: Boolean, default: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

// Indexes for filtering / search
productSchema.index({ category: 1, price: 1 });
productSchema.index({ title: "text", description: "text", brand: "text" });

// Virtual: effective price after discount
productSchema.virtual("finalPrice").get(function () {
  return +(this.price * (1 - this.discountPercent / 100)).toFixed(2);
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

// Recompute average rating when a review is added/removed
productSchema.methods.recomputeRating = function () {
  if (this.reviews.length === 0) {
    this.ratings = 0;
    this.numReviews = 0;
    return;
  }
  const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
  this.ratings = +(sum / this.reviews.length).toFixed(1);
  this.numReviews = this.reviews.length;
};

module.exports = mongoose.model("Product", productSchema);
