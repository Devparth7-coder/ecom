require("dotenv").config();
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-for-jest";

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");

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
  await User.deleteMany({});
});

describe("POST /api/auth/register", () => {
  it("creates a user and returns a token", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Alice", email: "alice@x.com", password: "secret123" });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("alice@x.com");
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("rejects short passwords", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Bob", email: "bob@x.com", password: "123" });
    expect(res.status).toBe(400);
  });

  it("rejects duplicate emails", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "X", email: "dup@x.com", password: "secret123" });
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Y", email: "dup@x.com", password: "secret123" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  const seed = async () =>
    request(app)
      .post("/api/auth/register")
      .send({ name: "Linda", email: "l@x.com", password: "secret123" });

  it("logs in with correct creds", async () => {
    await seed();
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "l@x.com", password: "secret123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it("rejects wrong password", async () => {
    await seed();
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "l@x.com", password: "WRONG" });
    expect(res.status).toBe(401);
  });
});
