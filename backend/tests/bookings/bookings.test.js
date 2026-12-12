import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app.js";
import config from "../../src/config/config.js";
import bookingModel from "../../src/models/booking.model.js";
import eventModel from "../../src/models/event.model.js";
import userModel from "../../src/models/user.model.js";
import {
  clearTestDB,
  connectTestDB,
  disconnectTestDB,
} from "../setup/testDatabase.js";

const futureDate = () =>
  new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

const createUser = async (role, email) => {
  const user = await userModel.create({
    name: role,
    email,
    password: "password123",
    role,
  });
  const token = jwt.sign({ id: user.id }, config.jwtSecret, {
    expiresIn: "1h",
  });

  return { user, cookie: `token=${token}` };
};

const createEvent = (overrides = {}) =>
  eventModel.create({
    name: "Live Music Night",
    venue: "Central Hall",
    category: "concert",
    date: futureDate(),
    price: 45,
    seatsAvailable: 10,
    ...overrides,
  });

beforeAll(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("Booking API", () => {
  let admin;
  let user;
  let otherUser;

  beforeEach(async () => {
    admin = await createUser("admin", "admin@example.com");
    user = await createUser("user", "user@example.com");
    otherUser = await createUser("user", "other@example.com");
  });

  // Basic test cases
  describe("Basic booking behavior", () => {
    test("a signed-in user can book tickets and available seats decrease", async () => {
      const event = await createEvent();

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Cookie", user.cookie)
        .send({ tickets: 2 });

      expect(response.statusCode).toBe(201);
      expect(response.body.booking).toMatchObject({
        user: user.user.id,
        event: event.id,
        tickets: 2,
        totalPrice: 90,
        status: "confirmed",
      });
      expect(response.body.booking.createdAt).toBeDefined();
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(8);
    });

    test("admin can add seats to an event", async () => {
      const event = await createEvent();

      const response = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Cookie", admin.cookie)
        .send({ seats: 5 });

      expect(response.statusCode).toBe(200);
      expect(response.body.event.seatsAvailable).toBe(15);
    });

    test("a user can view only their own bookings", async () => {
      const event = await createEvent();
      await bookingModel.create({
        user: user.user.id,
        event: event.id,
        tickets: 2,
        totalPrice: 90,
      });
      await bookingModel.create({
        user: otherUser.user.id,
        event: event.id,
        tickets: 1,
        totalPrice: 45,
      });

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Cookie", user.cookie);

      expect(response.statusCode).toBe(200);
      expect(response.body.bookings).toHaveLength(1);
      expect(response.body.bookings[0].tickets).toBe(2);
      expect(response.body.bookings[0].event.name).toBe("Live Music Night");
    });

    test("a user can cancel their booking and seats are restored", async () => {
      const event = await createEvent({ seatsAvailable: 8 });
      const booking = await bookingModel.create({
        user: user.user.id,
        event: event.id,
        tickets: 2,
        totalPrice: 90,
      });
      await eventModel.updateOne(
        { _id: event.id },
        { $inc: { seatsAvailable: -2 } },
      );

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Cookie", user.cookie);

      expect(response.statusCode).toBe(200);
      expect(response.body.booking.status).toBe("cancelled");
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(8);
    });
  });

});
