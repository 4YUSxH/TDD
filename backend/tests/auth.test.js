import sum from '../src/controllers/temp.js';
import request from "supertest";
import app from "../src/app.js";

test('adds 1 + 2 to equal 3', () => {
  expect(sum(1, 2)).toBe(3);
});

describe("Health Check API", () => {
  test("should return 200 when server is running", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      success: true,
      message: "Server is running",
    });
  });

  test("should return 404 for an invalid route", async () => {
    const response = await request(app)
      .get("/invalid-route");

    expect(response.status).toBe(404);
  });
});
