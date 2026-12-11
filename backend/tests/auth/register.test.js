
import request from "supertest";
import app from "../../app.js";
import User from "../../models/User.js";

describe("POST /api/auth/register", () => {

  describe("Successful Registration", () => {

    test("REG-01: should register a user with valid details", async () => {
      const userData = {
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123"
      };

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData);

      expect(response.statusCode).toBe(201);

      const user = await User.findOne({ email: userData.email });
      expect(user).toBeTruthy();
    });

  });

});
