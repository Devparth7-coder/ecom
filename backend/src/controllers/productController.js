const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/products
exports.getProducts = asyncHandler(async (req, res) => {
  const {
    keyword = "",
    category,
    minPrice,
    maxPrice,
    sort = "-createdAt",
    page = 1,
    limit = 12,
  } = req.query;

  const query = { isActive: true };
  if (keyword) query.$text = { $search: keyword };
  if (category) query.category = category;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = +minPrice;
    if (maxPrice) query.price.$lte = +maxPrice;
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Product.find(query)
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .select("-reviews"),
    Product.countDocuments(query),
  ]);

  res.json({
    items,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    total,
  });
});

// GET /api/products/:id
exports.getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate(
    "reviews.user",
    "name"
  );
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

// GET /api/products/categories
exports.getCategories = asyncHandler(async (req, res) => {
  const cats = await Product.distinct("category", { isActive: true });
  res.json(cats);
});

// POST /api/products  (admin)
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

// PATCH /api/products/:id  (admin)
exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

// DELETE /api/products/:id  (admin)
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product removed" });
});

// POST /api/products/:id/reviews
exports.createReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );
  if (alreadyReviewed) {
    return res.status(400).json({ message: "Product already reviewed" });
  }

  product.reviews.push({
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  });
  product.recomputeRating();
  await product.save();
  res.status(201).json({ message: "Review added" });
});

// GET /api/products/top
exports.getTopProducts = asyncHandler(async (req, res) => {
  const items = await Product.find({ isActive: true })
    .sort({ ratings: -1, numReviews: -1 })
    .limit(8)
    .select("-reviews");
  res.json(items);
});
