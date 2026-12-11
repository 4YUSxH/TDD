import request from "supertest";
import app from "../../src/app.js";

import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
} from "../setup/testDatabase.js";

beforeAll(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

// Helper to register a user before login tests
const createUser = async (overrides = {}) => {
  const userData = {
    name: "Ayush",
    email: "ayush@example.com",
    password: "password123",
    ...overrides,
  };

  const response = await request(app).post("/api/auth/register").send(userData);

  expect(response.statusCode).toBe(201);

  return userData;
};

describe("POST /api/auth/login", () => {
  // ==========================================
  // SUCCESSFUL LOGIN
  // ==========================================

  describe("Successful Login", () => {
    test("LOGIN-01: should login user with valid credentials", async () => {
      const user = await createUser();

      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: user.password,
      });

      expect(response.statusCode).toBe(200);
    });

    test("LOGIN-02: should return authentication token after successful login", async () => {
      const user = await createUser();

      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: user.password,
        
      });

      expect(response.statusCode).toBe(200);
      expect(response.body).toHaveProperty("token");
    });

    test("LOGIN-03: should return user details after successful login", async () => {
      const user = await createUser();

      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: user.password,
      });

      expect(response.statusCode).toBe(200);
      expect(response.body).toHaveProperty("user");
    });

    test("LOGIN-04: should not expose password in response", async () => {
      const user = await createUser();

      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: user.password,
      });

      expect(response.statusCode).toBe(200);

      expect(response.body.user).not.toHaveProperty("password");
    });
  });

  // ==========================================
  // INVALID CREDENTIALS
  // ==========================================

  describe("Invalid Credentials", () => {
    test("LOGIN-05: should reject incorrect password", async () => {
      const user = await createUser();

      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: "wrongpassword",
      });

      expect(response.statusCode).toBe(401);
    });

    test("LOGIN-06: should reject unregistered email", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "unknown@example.com",
        password: "password123",
      });

      expect(response.statusCode).toBe(401);
    });

    test("LOGIN-07: should reject incorrect email and password", async () => {
      await createUser();

      const response = await request(app).post("/api/auth/login").send({
        email: "wrong@example.com",
        password: "wrongpassword",
      });

      expect(response.statusCode).toBe(401);
    });

    test("LOGIN-08: should reject password belonging to another user", async () => {
      await createUser({
        username: "Ayush",
        email: "ayush@example.com",
        password: "password123",
      });

      await createUser({
        username: "Rahul",
        email: "rahul@example.com",
        password: "rahulpassword",
      });

      const response = await request(app).post("/api/auth/login").send({
        email: "ayush@example.com",
        password: "rahulpassword",
      });

      expect(response.statusCode).toBe(401);
    });
  });

  // ==========================================
  // MISSING REQUIRED FIELDS
  // ==========================================

  describe("Missing Required Fields", () => {
    test("LOGIN-09: should reject request without email", async () => {
      const response = await request(app).post("/api/auth/login").send({
        password: "password123",
      });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-10: should reject request without password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "ayush@example.com",
      });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-11: should reject request without email and password", async () => {
      const response = await request(app).post("/api/auth/login").send({});

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-12: should reject empty email", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "",
        password: "password123",
      });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-13: should reject empty password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "ayush@example.com",
        password: "",
      });

      expect(response.statusCode).toBe(400);
    });
  });

  // ==========================================
  // INVALID INPUT
  // ==========================================

  describe("Invalid Input", () => {
    test("LOGIN-14: should reject invalid email format", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "invalid-email",
        password: "password123",
      });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-15: should reject email containing only spaces", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "   ",
        password: "password123",
      });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-16: should reject email provided as a number", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: 12345,
        password: "password123",
      });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-17: should reject password provided as an object", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "ayush@example.com",
          password: { value: "password123" },
        });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-18: should reject null email and password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: null,
        password: null,
      });

      expect(response.statusCode).toBe(400);
    });
  });

  // ==========================================
  // EDGE CASES
  // ==========================================

  describe("Edge Cases", () => {
    test("LOGIN-19: should reject password containing only spaces", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "ayush@example.com",
        password: "   ",
      });

      expect(response.statusCode).toBe(401);
    });

    test("LOGIN-20: should reject login with NoSQL injection-like email input", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: { $ne: null },
          password: "password123",
        });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-21: should handle additional unexpected fields", async () => {
      const user = await createUser();

      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: user.password,
        role: "admin",
      });

      expect(response.statusCode).toBe(200);
    });

    test("LOGIN-22: should reject login with wrong password even if email exists", async () => {
      const user = await createUser();

      const response = await request(app).post("/api/auth/login").send({
        email: user.email,
        password: "incorrect123",
      });

      expect(response.statusCode).toBe(401);
    });
  });
});
