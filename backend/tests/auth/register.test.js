import request from "supertest";
import app from "../../src/app.js";
import userModel from "../../src/models/user.model.js";

import mongoose from "mongoose";
import config from "../../src/config/config.js";

beforeAll(async () => {
  await mongoose.connect(config.mongo_uri);
});

beforeEach(async () => {
  await userModel.deleteMany({});
});

afterAll(async () => {
  await userModel.deleteMany({});
  await mongoose.disconnect();
});

describe("POST /api/auth/register", () => {
  // ==========================================
  // SUCCESSFUL REGISTRATION
  // ==========================================

  describe("Successful Registration", () => {
    test("REG-01: should register a user with valid details", async () => {
      const userData = {
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      };

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData);

      expect(response.statusCode).toBe(201);
    });

    test("REG-02: should save the registered user in database", async () => {
      const userData = {
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      };

      await request(app).post("/api/auth/register").send(userData);

      const user = await userModel.findOne({
        email: userData.email,
      });

      expect(user).toBeTruthy();
      expect(user.name).toBe(userData.name);
      expect(user.email).toBe(userData.email);
    });

    test("REG-03: should return user details in response", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      });

      expect(response.statusCode).toBe(201);
      expect(response.body).toBeDefined();
    });

    test("REG-04: should not expose password in response", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      });

      const responseBody = JSON.stringify(response.body);

      expect(responseBody).not.toContain("password123");
      expect(response.body).not.toHaveProperty("password");
    });

    test("REG-05: should store hashed password instead of plaintext", async () => {
      const userData = {
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      };

      await request(app).post("/api/auth/register").send(userData);

      const user = await userModel.findOne({
        email: userData.email,
      });

      expect(user.password).not.toBe(userData.password);
    });

    test("REG-06: should create exactly one user", async () => {
      await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      });

      const count = await userModel.countDocuments();

      expect(count).toBe(1);
    });
  });

  // ==========================================
  // REQUIRED FIELD VALIDATION
  // ==========================================

  describe("Required Field Validation", () => {
    test.each([
      [
        "REG-07",
        "name",
        { email: "ayush@example.com", password: "password123" },
      ],
      ["REG-08", "email", { name: "Ayush", password: "password123" }],
      ["REG-09", "password", { name: "Ayush", email: "ayush@example.com" }],
    ])(
      "%s: should reject registration without %s",
      async (id, field, userData) => {
        const response = await request(app)
          .post("/api/auth/register")
          .send(userData);

        expect(response.statusCode).toBe(400);
        expect(await userModel.countDocuments()).toBe(0);
      },
    );

    test.each([
      [
        "REG-10",
        "empty name",
        {
          name: "",
          email: "ayush@example.com",
          password: "password123",
        },
      ],
      [
        "REG-11",
        "empty email",
        {
          name: "Ayush",
          email: "",
          password: "password123",
        },
      ],
      [
        "REG-12",
        "empty password",
        {
          name: "Ayush",
          email: "ayush@example.com",
          password: "",
        },
      ],
      [
        "REG-13",
        "all empty fields",
        {
          name: "",
          email: "",
          password: "",
        },
      ],
    ])(
      "%s: should reject registration with %s",
      async (id, description, userData) => {
        const response = await request(app)
          .post("/api/auth/register")
          .send(userData);

        expect(response.statusCode).toBe(400);
        expect(await userModel.countDocuments()).toBe(0);
      },
    );
  });

  // ==========================================
  // EMAIL VALIDATION
  // ==========================================

  describe("Email Validation", () => {
    test.each([
      ["REG-14", "invalid email", "ayushexample.com"],
      ["REG-15", "missing domain", "ayush@"],
      ["REG-16", "missing username", "@example.com"],
      ["REG-17", "missing domain extension", "ayush@example"],
      ["REG-18", "email with spaces", "ayush @example.com"],
    ])("%s: should reject %s", async (id, description, email) => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email,
        password: "password123",
      });

      expect(response.statusCode).toBe(400);
      expect(await userModel.countDocuments()).toBe(0);
    });

    test("REG-19: should trim whitespace around email", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "  ayush@example.com  ",
        password: "password123",
      });

      expect(response.statusCode).toBe(201);

      const user = await userModel.findOne({
        email: "ayush@example.com",
      });

      expect(user).toBeTruthy();
    });

    test("REG-20: should normalize email casing", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "AYUSH@EXAMPLE.COM",
        password: "password123",
      });

      expect(response.statusCode).toBe(201);

      const user = await userModel.findOne({
        email: "ayush@example.com",
      });

      expect(user).toBeTruthy();
    });
  });

  // ==========================================
  // PASSWORD VALIDATION
  // ==========================================

  describe("Password Validation", () => {
    test("REG-21: should reject password shorter than 8 characters", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "pass123",
      });

      expect(response.statusCode).toBe(400);
      expect(await userModel.countDocuments()).toBe(0);
    });

    test("REG-22: should accept password with exactly 8 characters", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "pass1234",
      });

      expect(response.statusCode).toBe(201);
    });

    test("REG-23: should reject password containing only whitespace", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "        ",
      });

      expect(response.statusCode).toBe(400);
      expect(await userModel.countDocuments()).toBe(0);
    });

    test("REG-24: should accept password containing special characters", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "Pass@123!",
      });

      expect(response.statusCode).toBe(201);
    });
  });

  // ==========================================
  // DUPLICATE REGISTRATION
  // ==========================================

  describe("Duplicate Registration", () => {
    const userData = {
      name: "Ayush",
      email: "ayush@example.com",
      password: "password123",
    };

    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(userData);
    });

    test("REG-25: should reject registration with an existing email", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(userData);

      expect(response.statusCode).toBe(409);
    });

    test("REG-26: should not create duplicate user accounts", async () => {
      await request(app).post("/api/auth/register").send(userData);

      const count = await userModel.countDocuments({
        email: userData.email,
      });

      expect(count).toBe(1);
    });

    test("REG-27: should reject duplicate email with different casing", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Another User",
        email: "AYUSH@EXAMPLE.COM",
        password: "password456",
      });

      expect(response.statusCode).toBe(400);
    });

    test("REG-28: should not modify existing user details on duplicate registration", async () => {
      await request(app).post("/api/auth/register").send({
        name: "Different Name",
        email: userData.email,
        password: "differentpassword",
      });

      const user = await userModel.findOne({
        email: userData.email,
      });

      expect(user.name).toBe(userData.name);
    });
  });

  // ==========================================
  // REQUEST BODY VALIDATION
  // ==========================================

  describe("Request Body Validation", () => {
    test("REG-29: should reject empty request body", async () => {
      const response = await request(app).post("/api/auth/register").send({});

      expect(response.statusCode).toBe(400);
      expect(await userModel.countDocuments()).toBe(0);
    });

    test("REG-30: should reject null field values", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: null,
        email: null,
        password: null,
      });

      expect(response.statusCode).toBe(400);
      expect(await userModel.countDocuments()).toBe(0);
    });

    test("REG-31: should reject non-string field values", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: 123,
        email: true,
        password: 12345678,
      });

      expect(response.statusCode).toBe(400);
      expect(await userModel.countDocuments()).toBe(0);
    });

    test("REG-32: should reject malformed JSON request body", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .set("Content-Type", "application/json")
        .send('{"name":');

      expect(response.statusCode).toBe(400);
      expect(await userModel.countDocuments()).toBe(0);
    });
  });

  // ==========================================
  // JWT AUTHENTICATION & COOKIE
  // ==========================================

  describe("JWT Authentication & Cookie", () => {
    test("REG-33: should generate JWT after successful registration", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      });

      expect(response.statusCode).toBe(201);

      const cookies = response.headers["set-cookie"];

      expect(cookies).toBeDefined();
      expect(cookies.length).toBeGreaterThan(0);
    });

    test("REG-34: should save JWT in an HTTP-only cookie", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      });

      const cookies = response.headers["set-cookie"];

      expect(cookies).toBeDefined();
      expect(cookies.some((cookie) => /HttpOnly/i.test(cookie))).toBe(true);
    });

    test("REG-35: should set secure cookie configuration in production", async () => {
      // Test only if your application supports environment-based
      // cookie configuration. Set NODE_ENV before app initialization.
    });

    test("REG-36: should set SameSite cookie attribute", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      });

      const cookies = response.headers["set-cookie"];

      expect(cookies).toBeDefined();
      expect(cookies.some((cookie) => /SameSite=/i.test(cookie))).toBe(true);
    });

    test("REG-37: should not generate token for invalid registration", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Ayush",
        email: "invalid-email",
        password: "password123",
      });

      expect(response.statusCode).toBe(400);
      expect(response.headers["set-cookie"]).toBeUndefined();
    });

    test("REG-38: should not generate token for duplicate registration", async () => {
      const userData = {
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      };

      await request(app).post("/api/auth/register").send(userData);

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData);

      expect(response.statusCode).toBe(409);
      expect(response.headers["set-cookie"]).toBeUndefined();
    });
  });
});
