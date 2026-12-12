
import request from "supertest";
import app from "../../src/app.js";
import User from "../../src/models/user.model.js";

describe("GET /api/auth/me", () => {
  let token;
  let user;

  beforeEach(async () => {
    // Create a test user
    user = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });

    // Login to obtain a valid JWT
    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "password123",
      });

    token = loginResponse.body.token;
  });

  describe("Successful Authentication", () => {
    it("GETME-01: should return 200 for a valid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.statusCode).toBe(200);
    });

    it("GETME-02: should return the authenticated user's details", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.body.user).toMatchObject({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      });
    });

    it("GETME-03: should not return the user's password", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.body.user).not.toHaveProperty("password");
    });
  });

  describe("Failed Authentication", () => {
    it("GETME-04: should return 401 if token is missing", async () => {
      const response = await request(app)
        .get("/api/auth/me");

      expect(response.statusCode).toBe(401);
    });
  });
});
