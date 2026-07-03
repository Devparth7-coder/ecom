require("dotenv").config();
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-for-jest";

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const Product = require("../src/models/Product");

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

afterEach(async () => {
  await Product.deleteMany({});
});

describe("GET /api/products", () => {
  it("returns an empty list initially", async () => {
    const res = await request(app).get("/api/products");
    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect(res.body.total).toBe(0);
  });

  it("returns products with pagination", async () => {
    await Product.insertMany(
      Array.from({ length: 15 }, (_, i) => ({
        title: `Item ${i}`,
        description: "desc",
        category: "electronics",
        price: 10 + i,
        stock: 5,
        images: ["https://example.com/x.jpg"],
      }))
    );
    const res = await request(app).get("/api/products?limit=5&page=2");
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(5);
    expect(res.body.total).toBe(15);
    expect(res.body.pages).toBe(3);
  });

  it("filters by category", async () => {
    await Product.insertMany([
      { title: "A", description: "d", category: "books", price: 1, stock: 1, images: ["x"] },
      { title: "B", description: "d", category: "toys", price: 1, stock: 1, images: ["x"] },
    ]);
    const res = await request(app).get("/api/products?category=books");
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].category).toBe("books");
  });
});

describe("GET /api/products/:id", () => {
  it("returns 404 for missing product", async () => {
    const res = await request(app).get(
      "/api/products/507f1f77bcf86cd799439011"
    );
    expect(res.status).toBe(404);
  });
});
