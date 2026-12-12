import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../src/app.js";
import config from "../../src/config/config.js";
import eventModel from "../../src/models/event.model.js";
import userModel from "../../src/models/user.model.js";
import {
  clearTestDB,
  connectTestDB,
  disconnectTestDB,
} from "../setup/testDatabase.js";

const futureDate = (days = 5) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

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

const validEvent = (overrides = {}) => ({
  name: "Live Music Night",
  venue: "Central Hall",
  category: "Music",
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

describe("Event API", () => {
  let adminCookie;
  let userCookie;

  beforeEach(async () => {
    const admin = await createUser("admin", "admin@example.com");
    const user = await createUser("user", "user@example.com");
    adminCookie = admin.cookie;
    userCookie = user.cookie;
  });

  // Basic test cases
  describe("Basic event API behavior", () => {
    test("admin can create an event", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Cookie", adminCookie)
        .send(validEvent());

      expect(response.statusCode).toBe(201);
      expect(response.body.event).toMatchObject({
        name: "Live Music Night",
        venue: "Central Hall",
        category: "Music",
        price: 45,
        seatsAvailable: 10,
      });
      expect(response.body.event.eventCode).toMatch(/^EVT-/);
      await expect(eventModel.countDocuments()).resolves.toBe(1);
    });

    test("server generates a different event code for each event", async () => {
      const firstEvent = await eventModel.create(validEvent());
      const secondEvent = await eventModel.create(
        validEvent({ name: "Another Event" }),
      );

      expect(firstEvent.eventCode).toMatch(/^EVT-/);
      expect(secondEvent.eventCode).toMatch(/^EVT-/);
      expect(firstEvent.eventCode).not.toBe(secondEvent.eventCode);
    });

    test("admin can update an event code", async () => {
      const event = await eventModel.create(validEvent());

      const response = await request(app)
        .put(`/api/events/${event.id}`)
        .set("Cookie", adminCookie)
        .send({ eventCode: "new-code" });

      expect(response.statusCode).toBe(200);
      expect(response.body.event.eventCode).toBe("NEW-CODE");
    });

    test("rejects a duplicate event code when creating an event", async () => {
      const eventCode = "SUMMER-2027";
      const firstResponse = await request(app)
        .post("/api/events")
        .set("Cookie", adminCookie)
        .send(validEvent({ eventCode: eventCode.toLowerCase() }));
      const duplicateResponse = await request(app)
        .post("/api/events")
        .set("Cookie", adminCookie)
        .send(validEvent({ eventCode }));

      expect(firstResponse.statusCode).toBe(201);
      expect(firstResponse.body.event.eventCode).toBe(eventCode);
      expect(duplicateResponse.statusCode).toBe(409);
      expect(duplicateResponse.body.message).toMatch(/event code/i);
    });

    test("rejects updating an event to another event's code", async () => {
      const firstEvent = await eventModel.create(
        validEvent({ eventCode: "FIRST-CODE" }),
      );
      await eventModel.create(validEvent({ eventCode: "SECOND-CODE" }));

      const response = await request(app)
        .put(`/api/events/${firstEvent.id}`)
        .set("Cookie", adminCookie)
        .send({ eventCode: "SECOND-CODE" });

      expect(response.statusCode).toBe(409);
      expect(response.body.message).toMatch(/event code/i);
      await expect(
        eventModel.findById(firstEvent.id).then((event) => event.eventCode),
      ).resolves.toBe("FIRST-CODE");
    });

    test("a signed-in user can list upcoming events in date order", async () => {
      await eventModel.create([
        validEvent({ name: "Later Event", date: futureDate(9) }),
        validEvent({ name: "Sooner Event", date: futureDate(4) }),
      ]);
      await eventModel.collection.insertOne(
        validEvent({
          name: "Past Event",
          eventCode: "EVT-PAST",
          date: new Date("2020-01-01T00:00:00.000Z"),
        }),
      );

      const response = await request(app)
        .get("/api/events")
        .set("Cookie", userCookie);

      expect(response.statusCode).toBe(200);
      expect(response.body.events.map((event) => event.name)).toEqual([
        "Sooner Event",
        "Later Event",
      ]);
    });

    test("a signed-in user can search upcoming events by text, dates, and price", async () => {
      const matchingDate = futureDate(6);
      await eventModel.create([
        validEvent({ date: matchingDate }),
        validEvent({
          name: "Comedy Night",
          category: "Comedy",
          date: futureDate(6),
          price: 20,
        }),
        validEvent({
          name: "Jazz Festival",
          venue: "Other Hall",
          date: futureDate(6),
          price: 45,
        }),
      ]);

      const day = matchingDate.slice(0, 10);
      const response = await request(app)
        .get(
          `/api/events/search?name=music&venue=central&category=music&startDate=${day}&endDate=${day}&minPrice=30&maxPrice=50`,
        )
        .set("Cookie", userCookie);

      expect(response.statusCode).toBe(200);
      expect(response.body.events).toHaveLength(1);
      expect(response.body.events[0].name).toBe("Live Music Night");
    });

    test("admin can update an event", async () => {
      const event = await eventModel.create(validEvent());

      const response = await request(app)
        .put(`/api/events/${event.id}`)
        .set("Cookie", adminCookie)
        .send({ name: "Updated Music Night", price: 55 });

      expect(response.statusCode).toBe(200);
      expect(response.body.event).toMatchObject({
        name: "Updated Music Night",
        price: 55,
      });
    });

    test("admin can delete an event", async () => {
      const event = await eventModel.create(validEvent());

      const response = await request(app)
        .delete(`/api/events/${event.id}`)
        .set("Cookie", adminCookie);

      expect(response.statusCode).toBe(200);
      await expect(eventModel.countDocuments()).resolves.toBe(0);
    });
  });

  // Edge cases
  describe("Edge cases", () => {
    test("rejects event reads without authentication", async () => {
      const response = await request(app).get("/api/events");

      expect(response.statusCode).toBe(401);
    });

    test("prevents a regular user from creating an event", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Cookie", userCookie)
        .send(validEvent());

      expect(response.statusCode).toBe(403);
      await expect(eventModel.countDocuments()).resolves.toBe(0);
    });

    test("prevents a regular user from updating or deleting an event", async () => {
      const event = await eventModel.create(validEvent());
      const updateResponse = await request(app)
        .put(`/api/events/${event.id}`)
        .set("Cookie", userCookie)
        .send({ name: "Unauthorized update" });
      const deleteResponse = await request(app)
        .delete(`/api/events/${event.id}`)
        .set("Cookie", userCookie);

      expect(updateResponse.statusCode).toBe(403);
      expect(deleteResponse.statusCode).toBe(403);
      await expect(
        eventModel.findById(event.id).then((saved) => saved.name),
      ).resolves.toBe("Live Music Night");
    });

    test("rejects a past event date and a negative ticket price", async () => {
      const pastDateResponse = await request(app)
        .post("/api/events")
        .set("Cookie", adminCookie)
        .send(validEvent({ date: "2020-01-01T00:00:00.000Z" }));
      const negativePriceResponse = await request(app)
        .post("/api/events")
        .set("Cookie", adminCookie)
        .send(validEvent({ price: -1 }));

      expect(pastDateResponse.statusCode).toBe(400);
      expect(negativePriceResponse.statusCode).toBe(400);
      await expect(eventModel.countDocuments()).resolves.toBe(0);
    });

    test("requires an event time as well as a date", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Cookie", adminCookie)
        .send(validEvent({ date: "2027-01-01" }));

      expect(response.statusCode).toBe(400);
    });

    test("rejects reversed date and price search ranges", async () => {
      const response = await request(app)
        .get(
          "/api/events/search?startDate=2027-01-02&endDate=2027-01-01&minPrice=50&maxPrice=10",
        )
        .set("Cookie", userCookie);

      expect(response.statusCode).toBe(400);
    });

    test("rejects malformed event IDs and reports missing events", async () => {
      const invalidIdResponse = await request(app)
        .delete("/api/events/not-an-id")
        .set("Cookie", adminCookie);
      const missingEventResponse = await request(app)
        .delete("/api/events/64b000000000000000000000")
        .set("Cookie", adminCookie);

      expect(invalidIdResponse.statusCode).toBe(400);
      expect(missingEventResponse.statusCode).toBe(404);
    });

    test("rejects an empty update", async () => {
      const event = await eventModel.create(validEvent());
      const response = await request(app)
        .put(`/api/events/${event.id}`)
        .set("Cookie", adminCookie)
        .send({});

      expect(response.statusCode).toBe(400);
    });
  });
});
