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

// Helper to register a user
const createUser = async () => {
  const userData = {
    name: "Ayush",
    email: "ayush@example.com",
    password: "password123",
  };

  const response = await request(app).post("/api/auth/register").send(userData);

  expect(response.statusCode).toBe(201);

  return userData;
};

describe("GET /api/auth/me", () => {
  let token;
  let user;

  beforeEach(async () => {
    user = await createUser();

    const loginResponse = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: user.password,
    });

    expect(loginResponse.statusCode).toBe(200);

    token = loginResponse.body.token;
  });

  describe("Successful Authentication", () => {
    test("GETME-01: should return 200 for a valid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Cookie", `token=${token}`);

      expect(response.statusCode).toBe(200);
    });

    test("GETME-02: should return the authenticated user's details", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Cookie", `token=${token}`);

      expect(response.body.user).toMatchObject({
        name: user.name,
        email: user.email,
      });
    });

    test("GETME-03: should not return the user's password", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Cookie", `token=${token}`);

      expect(response.body.user).not.toHaveProperty("password");
    });
  });

  describe("Failed Authentication", () => {
    test("GETME-04: should return 401 if token is missing", async () => {
      const response = await request(app).get("/api/auth/me");

      expect(response.statusCode).toBe(401);
    });
  });
});
