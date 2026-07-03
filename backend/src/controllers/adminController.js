const User = require("../models/User");
const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/admin/stats
exports.getStats = asyncHandler(async (req, res) => {
  const [userCount, productCount, orderCount, revenueAgg] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
  ]);

  const lowStock = await Product.find({ stock: { $lte: 5 }, isActive: true })
    .select("title stock")
    .limit(10);

  const recentOrders = await Order.find({})
    .populate("user", "name email")
    .sort("-createdAt")
    .limit(5);

  res.json({
    userCount,
    productCount,
    orderCount,
    totalRevenue: revenueAgg[0]?.total || 0,
    lowStock,
    recentOrders,
  });
});

// GET /api/admin/users
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).sort("-createdAt").select("-passwordHash");
  res.json(users);
});
