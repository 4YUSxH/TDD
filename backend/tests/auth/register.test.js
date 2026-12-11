import request from "supertest";
import app from "../../src/app.js";
import userModel from "../../src/models/user.model.js";

import mongoose from "mongoose";
import config from "../../src/config/config.js";

beforeAll(async () => {
  await mongoose.connect(config.mongo_uri);
});

afterAll(async () => {
    await userModel.deleteMany({});
  await mongoose.disconnect();
});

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

      const user = await userModel.findOne({ email: userData.email });
      expect(user).toBeTruthy();
    });

  });

});
