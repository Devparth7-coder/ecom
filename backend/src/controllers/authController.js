const bcrypt = require("bcryptjs");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const signToken = require("../utils/generateToken");

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ message: "Email already in use" });
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  const token = signToken(user._id, user.role);
  res.status(201).json({ user: user.toSafeJSON(), token });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  const ok = await user.comparePassword(password);
  if (!ok) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  const token = signToken(user._id, user.role);
  res.json({ user: user.toSafeJSON(), token });
});

// GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

// PATCH /api/auth/me
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  if (email && email !== req.user.email) {
    const taken = await User.findOne({ email });
    if (taken) return res.status(400).json({ message: "Email already in use" });
    req.user.email = email;
  }
  if (name) req.user.name = name;
  await req.user.save();
  res.json({ user: req.user.toSafeJSON() });
});

// PATCH /api/auth/me/password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res
      .status(400)
      .json({ message: "New password must be at least 6 characters" });
  }
  const user = await User.findById(req.user._id).select("+passwordHash");
  const ok = await user.comparePassword(currentPassword);
  if (!ok) return res.status(401).json({ message: "Current password incorrect" });
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: "Password updated" });
});
