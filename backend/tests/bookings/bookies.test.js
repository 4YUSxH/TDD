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

  // Edge cases
  describe("Booking edge cases", () => {
    test("requires authentication to book tickets", async () => {
      const event = await createEvent();

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .send({ tickets: 1 });

      expect(response.statusCode).toBe(401);
    });

    test("rejects zero, fractional, or string ticket counts", async () => {
      const event = await createEvent();
      const zeroResponse = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Cookie", user.cookie)
        .send({ tickets: 0 });
      const fractionalResponse = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Cookie", user.cookie)
        .send({ tickets: 1.5 });
      const stringResponse = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Cookie", user.cookie)
        .send({ tickets: "2" });

      expect(zeroResponse.statusCode).toBe(400);
      expect(fractionalResponse.statusCode).toBe(400);
      expect(stringResponse.statusCode).toBe(400);
      await expect(bookingModel.countDocuments()).resolves.toBe(0);
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(10);
    });

    test("does not oversell when requested tickets exceed available seats", async () => {
      const event = await createEvent({ seatsAvailable: 2 });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Cookie", user.cookie)
        .send({ tickets: 3 });

      expect(response.statusCode).toBe(409);
      await expect(bookingModel.countDocuments()).resolves.toBe(0);
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(2);
    });

    test("does not book an event that has already started", async () => {
      const event = await createEvent();
      await eventModel.updateOne(
        { _id: event.id },
        { $set: { date: new Date(Date.now() - 60 * 1000) } },
      );

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Cookie", user.cookie)
        .send({ tickets: 1 });

      expect(response.statusCode).toBe(409);
      expect(response.body.message).toMatch(/event has already started/i);
      await expect(bookingModel.countDocuments()).resolves.toBe(0);
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(10);
    });

    test("concurrent bookings cannot oversell the remaining seats", async () => {
      const event = await createEvent({ seatsAvailable: 5 });

      const responses = await Promise.all([
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set("Cookie", user.cookie)
          .send({ tickets: 4 }),
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set("Cookie", otherUser.cookie)
          .send({ tickets: 4 }),
      ]);

      expect(responses.map((response) => response.statusCode).sort()).toEqual([
        201, 409,
      ]);
      await expect(bookingModel.countDocuments()).resolves.toBe(1);
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(1);
    });

    test("only admins can add seats", async () => {
      const event = await createEvent();

      const response = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Cookie", user.cookie)
        .send({ seats: 5 });

      expect(response.statusCode).toBe(403);
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(10);
    });

    test("rejects zero, fractional, or string seat counts", async () => {
      const event = await createEvent();
      const zeroResponse = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Cookie", admin.cookie)
        .send({ seats: 0 });
      const fractionalResponse = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Cookie", admin.cookie)
        .send({ seats: 1.5 });
      const stringResponse = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Cookie", admin.cookie)
        .send({ seats: "2" });

      expect(zeroResponse.statusCode).toBe(400);
      expect(fractionalResponse.statusCode).toBe(400);
      expect(stringResponse.statusCode).toBe(400);
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(10);
    });

    test("a different user cannot cancel someone else's booking", async () => {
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
        .set("Cookie", otherUser.cookie);

      expect(response.statusCode).toBe(404);
      await expect(bookingModel.findById(booking.id).then((saved) => saved.status))
        .resolves.toBe("confirmed");
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(6);
    });

    test("a booking cannot be cancelled more than once", async () => {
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

      const firstResponse = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Cookie", user.cookie);
      const secondResponse = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Cookie", user.cookie);

      expect(firstResponse.statusCode).toBe(200);
      expect(secondResponse.statusCode).toBe(409);
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(8);
    });

    test("a booking cannot be cancelled after the event starts", async () => {
      const event = await createEvent({ seatsAvailable: 8 });
      const booking = await bookingModel.create({
        user: user.user.id,
        event: event.id,
        tickets: 2,
        totalPrice: 90,
      });
      await eventModel.updateOne(
        { _id: event.id },
        { $set: { date: new Date(Date.now() - 60 * 1000) }, $inc: { seatsAvailable: -2 } },
      );

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Cookie", user.cookie);

      expect(response.statusCode).toBe(409);
      expect(response.body.message).toMatch(/event has started/i);
      await expect(bookingModel.findById(booking.id).then((saved) => saved.status))
        .resolves.toBe("confirmed");
      await expect(
        eventModel.findById(event.id).then((savedEvent) => savedEvent.seatsAvailable),
      ).resolves.toBe(6);
    });

  });
});
