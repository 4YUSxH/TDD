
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

describe("POST /api/auth/login", () => {

  describe("Successful Login", () => {

    test("LOGIN-01: should login user with valid credentials", async () => {

      const userData = {
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123"
      };

      // Create a user first using the existing registration API
      await request(app)
        .post("/api/auth/register")
        .send(userData);

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: userData.email,
          password: userData.password
        });

      expect(response.statusCode).toBe(200);

    });

  });

});

