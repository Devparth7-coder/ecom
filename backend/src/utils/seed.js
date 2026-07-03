require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");

const sampleProducts = [
  {
    title: "Wireless Noise-Cancelling Headphones",
    description:
      "Premium over-ear headphones with 40h battery, adaptive ANC, and hi-res audio.",
    brand: "AudioWave",
    category: "electronics",
    price: 299.99,
    discountPercent: 20,
    stock: 35,
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    ],
    tags: ["headphones", "audio", "wireless"],
  },
  {
    title: "4K Smart TV 55-inch",
    description:
      "Cinematic 4K UHD display with HDR10+, built-in streaming, and voice remote.",
    brand: "VisionPro",
    category: "electronics",
    price: 649.0,
    discountPercent: 15,
    stock: 12,
    images: [
      "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600",
    ],
    tags: ["tv", "smart", "4k"],
  },
  {
    title: "Mechanical Gaming Keyboard RGB",
    description: "Hot-swappable switches, per-key RGB, aircraft-grade aluminum.",
    brand: "KeyForge",
    category: "electronics",
    price: 129.5,
    discountPercent: 10,
    stock: 50,
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600",
    ],
    tags: ["keyboard", "gaming", "rgb"],
  },
  {
    title: "Classic Denim Jacket",
    description: "Timeless mid-wash denim with a tailored fit and brass buttons.",
    brand: "NorthCraft",
    category: "fashion",
    price: 79.99,
    stock: 80,
    images: [
      "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600",
    ],
    tags: ["jacket", "denim", "unisex"],
  },
  {
    title: "Running Shoes — Ultraboost",
    description: "Energy-returning midsole, breathable knit upper, all-day comfort.",
    brand: "StrideLab",
    category: "sports",
    price: 159.0,
    discountPercent: 25,
    stock: 40,
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    ],
    tags: ["shoes", "running"],
  },
  {
    title: "Yoga Mat Pro",
    description: "Eco TPE, 6mm thick, non-slip on both sides, with carrying strap.",
    brand: "ZenGear",
    category: "sports",
    price: 39.99,
    stock: 120,
    images: [
      "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600",
    ],
    tags: ["yoga", "fitness"],
  },
  {
    title: "Modern Ceramic Vase Set",
    description: "Set of 3 minimalist ceramic vases in matte neutrals.",
    brand: "HausLiving",
    category: "home",
    price: 49.99,
    discountPercent: 5,
    stock: 60,
    images: [
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=600",
    ],
    tags: ["decor", "vase"],
  },
  {
    title: "The Pragmatic Programmer (20th Anniversary)",
    description: "Classic guide to software craftsmanship, updated edition.",
    brand: "Addison-Wesley",
    category: "books",
    price: 29.5,
    stock: 200,
    images: [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600",
    ],
    tags: ["book", "programming"],
  },
  {
    title: "Vitamin C Brightening Serum",
    description: "10% L-ascorbic acid + hyaluronic acid for radiant skin.",
    brand: "GlowLab",
    category: "beauty",
    price: 24.99,
    discountPercent: 30,
    stock: 90,
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600",
    ],
    tags: ["skincare", "serum"],
  },
  {
    title: "Building Blocks Set — 1500 pcs",
    description: "Compatible with major brands, includes storage bin and idea book.",
    brand: "BrickWorks",
    category: "toys",
    price: 54.0,
    stock: 70,
    images: [
      "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600",
    ],
    tags: ["toys", "kids"],
  },
  {
    title: "Organic Cold-Pressed Olive Oil 1L",
    description: "Single-origin, extra virgin, cold-pressed within 6 hours of harvest.",
    brand: "TerraOlive",
    category: "grocery",
    price: 18.99,
    stock: 150,
    images: [
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600",
    ],
    tags: ["oil", "organic"],
  },
  {
    title: "Smart Home Hub",
    description:
      "Compatible with Alexa/Google, controls 50k+ devices over Zigbee, Z-Wave, Wi-Fi.",
    brand: "NexusHome",
    category: "electronics",
    price: 89.0,
    stock: 25,
    images: [
      "https://images.unsplash.com/photo-1558002038-1055907df827?w=600",
    ],
    tags: ["smart-home", "hub"],
  },
];

(async () => {
  try {
    await connectDB(process.env.MONGO_URI);

    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Coupon.deleteMany({}),
    ]);

    const passwordHash = await bcrypt.hash("admin123", 12);
    const admin = await User.create({
      name: "ShopWave Admin",
      email: "admin@shop.dev",
      passwordHash,
      role: "admin",
    });

    const userHash = await bcrypt.hash("password123", 12);
    await User.create({
      name: "Jane Doe",
      email: "jane@example.com",
      passwordHash: userHash,
      role: "user",
    });

    const products = await Product.insertMany(sampleProducts);

    // Add a couple of seeded reviews to a few products
    products[0].reviews.push({
      user: admin._id,
      name: admin.name,
      rating: 5,
      comment: "Best headphones I've owned.",
    });
    products[0].recomputeRating();
    await products[0].save();

    await Coupon.insertMany([
      {
        code: "WELCOME10",
        type: "percent",
        value: 10,
        minOrderAmount: 30,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
        maxUses: 1000,
      },
      {
        code: "FREESHIP",
        type: "fixed",
        value: 10,
        minOrderAmount: 0,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      },
    ]);

    console.log("✅ Seed complete:");
    console.log("   Admin login → admin@shop.dev / admin123");
    console.log("   User  login → jane@example.com / password123");
    console.log(`   ${products.length} products, 2 coupons created`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  }
})();
