# AI Conversation: User Registration TDD

Tool: ChatGPT
Feature: User Login
Approach: Test-Driven Development (TDD)
UseCase: Gave taste cases and make it written them and finding edge cases 

---

## User

I've set up Jest and Supertest and I'm following the TDD approach for my MERN-based Event Ticket Booking Platform.

I've already created my registration test file with MongoDB connection setup, database cleanup, and a successful registration and login test.

Here's my current test file:  LOGIN-01: should login user with valid credentials, LOGIN-02: should return authentication token after successful login, LOGIN-03: should return user details after successful login, LOGIN-04: should not expose password in response

I want you to write the remaining test cases for user login based on my existing setup.

Cover the important registration scenarios and edge cases

My application also uses JWT authentication with HTTP-only cookies, so include the relevant token and cookie test cases.

Use my existing imports, endpoint, model and project structure. Keep the tests clean and organized using Jest and Supertest.

Don't write any implementation code. I only need the test cases because I'm following the Red-Green-Refactor cycle.

# AI Assistant

Got it. You want the complete login test file starting from LOGIN-05, because LOGIN-01 to LOGIN-04 are already implemented.

I'll continue with your existing imports, createUser helper, endpoint, and project structure.


import request from "supertest";
import app from "../../src/app.js";

import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
} from "../setup/testDatabase.js";

// Helper to register a user before login tests
const createUser = async (overrides = {}) => {
  const userData = {
    name: "Ayush",
    email: "ayush@example.com",
    password: "password123",
    ...overrides,
  };

  const response = await request(app)
    .post("/api/auth/register")
    .send(userData);

  expect(response.statusCode).toBe(201);

  return userData;
};

beforeAll(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("POST /api/auth/login", () => {

  // ==========================================
  // INVALID CREDENTIALS
  // ==========================================

  describe("Invalid Credentials", () => {
    test("LOGIN-05: should reject incorrect password", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: "wrongpassword",
        });

      expect(response.statusCode).toBe(401);
    });

    test("LOGIN-06: should reject unregistered email", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "unknown@example.com",
          password: "password123",
        });

      expect(response.statusCode).toBe(401);
    });

    test("LOGIN-07: should reject incorrect email and password", async () => {
      await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "wrong@example.com",
          password: "wrongpassword",
        });

      expect(response.statusCode).toBe(401);
    });

    test("LOGIN-08: should reject password belonging to another user", async () => {
      await createUser();

      await createUser({
        name: "Rahul",
        email: "rahul@example.com",
        password: "rahulpassword",
      });

      const response = await request(app)
        .post("/api/auth/login")
        .send({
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
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          password: "password123",
        });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-10: should reject request without password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "ayush@example.com",
        });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-11: should reject request without email and password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({});

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-12: should reject empty email", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "",
          password: "password123",
        });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-13: should reject empty password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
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
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "invalid-email",
          password: "password123",
        });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-15: should reject email containing only spaces", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "   ",
          password: "password123",
        });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-16: should reject email provided as a number", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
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
      const response = await request(app)
        .post("/api/auth/login")
        .send({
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
      const response = await request(app)
        .post("/api/auth/login")
        .send({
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

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: user.password,
          role: "admin",
        });

      expect(response.statusCode).toBe(200);
    });

    test("LOGIN-22: should reject login with wrong password even if email exists", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: "incorrect123",
        });

      expect(response.statusCode).toBe(401);
    });
  });

  // ==========================================
  // JWT TOKEN VALIDATION
  // ==========================================

  describe("JWT Token Validation", () => {
    test("LOGIN-23: should return a valid JWT token after successful login", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: user.password,
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.token).toBeDefined();

      expect(response.body.token.split(".")).toHaveLength(3);
    });

    test("LOGIN-24: should return different tokens for different users", async () => {
      const user1 = await createUser();

      const user2 = await createUser({
        name: "Rahul",
        email: "rahul@example.com",
        password: "rahulpassword",
      });

      const response1 = await request(app)
        .post("/api/auth/login")
        .send({
          email: user1.email,
          password: user1.password,
        });

      const response2 = await request(app)
        .post("/api/auth/login")
        .send({
          email: user2.email,
          password: user2.password,
        });

      expect(response1.body.token).not.toBe(response2.body.token);
    });

    test("LOGIN-25: should not return authentication token after failed login", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: "wrongpassword",
        });

      expect(response.statusCode).toBe(401);
      expect(response.body).not.toHaveProperty("token");
    });
  });

  // ==========================================
  // COOKIE VALIDATION
  // ==========================================

  describe("Cookie Validation", () => {
    test("LOGIN-26: should set authentication cookie after successful login", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: user.password,
        });

      expect(response.statusCode).toBe(200);
      expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("LOGIN-27: should set authentication cookie as HTTP-only", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: user.password,
        });

      const cookies = response.headers["set-cookie"];

      expect(cookies).toBeDefined();
      expect(cookies.some((cookie) => /httponly/i.test(cookie))).toBe(true);
    });

    test("LOGIN-28: should not set authentication cookie after failed login", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: "wrongpassword",
        });

      expect(response.statusCode).toBe(401);
      expect(response.headers["set-cookie"]).toBeUndefined();
    });
  });

  // ==========================================
  // EMAIL HANDLING
  // ==========================================

  describe("Email Handling", () => {
    test("LOGIN-29: should handle email with uppercase characters", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email.toUpperCase(),
          password: user.password,
        });

      expect(response.statusCode).toBe(200);
    });

    test("LOGIN-30: should handle email with leading and trailing spaces", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: `  ${user.email}  `,
          password: user.password,
        });

      expect(response.statusCode).toBe(200);
    });
  });

  // ==========================================
  // PASSWORD EDGE CASES
  // ==========================================

  describe("Password Edge Cases", () => {
    test("LOGIN-31: should handle password containing special characters", async () => {
      const password = "Pass@123!#$";

      const user = await createUser({ password });

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: user.password,
        });

      expect(response.statusCode).toBe(200);
    });

    test("LOGIN-32: should treat password as case-sensitive", async () => {
      const user = await createUser({
        password: "Password123",
      });

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: "password123",
        });

      expect(response.statusCode).toBe(401);
    });

    test("LOGIN-33: should not trim whitespace from password", async () => {
      const user = await createUser({
        password: " password123 ",
      });

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: "password123",
        });

      expect(response.statusCode).toBe(401);
    });
  });

  // ==========================================
  // REQUEST SECURITY
  // ==========================================

  describe("Request Security", () => {
    test("LOGIN-34: should reject NoSQL injection-like password input", async () => {
      const user = await createUser();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: { $ne: null },
        });

      expect(response.statusCode).toBe(400);
    });

    test("LOGIN-35: should not expose internal server error details", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "unknown@example.com",
          password: "password123",
        });

      expect(response.statusCode).toBe(401);
      expect(response.body).not.toHaveProperty("stack");
    });

    test("LOGIN-36: should not modify stored password during login", async () => {
      const user = await createUser();

      const User = (await import("../../src/models/user.model.js")).default;

      const existingUser = await User.findOne({
        email: user.email,
      });

      const originalPassword = existingUser.password;

      await request(app)
        .post("/api/auth/login")
        .send({
          email: user.email,
          password: user.password,
        });

      const updatedUser = await User.findOne({
        email: user.email,
      });

      expect(updatedUser.password).toBe(originalPassword);
    });
  });
});

A few TDD notes:
1. Run one test at a time where practical: Red → Green → Refactor.
2. LOGIN-29 and LOGIN-30 assume your application normalizes emails.
3. LOGIN-33 assumes passwords are not trimmed.
4. LOGIN-26–28 assume your login API actually uses HTTP-only authentication cookies.
5. LOGIN-36 assumes your model path is ../../src/models/user.model.js. Adjust it if your filename differs.
Don't worry about implementing all 36 tests immediately. Your assessment should demonstrate meaningful behaviour and disciplined TDD, not just a huge test count.