import { adminApi } from "../../features/admin/services/admin.api";
import { authApi } from "../../features/auth/services/auth.api";
import { bookingsApi } from "../../features/bookings/services/bookings.api";
import { eventsApi } from "../../features/events/services/events.api";
import { ApiError, extractErrorMessage, http } from "./http";

describe("Axios http client & feature services", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  // basic -> write basic test: configures Axios instance with credentials and delegates service calls
  test("basic -> uses withCredentials and calls auth/events/bookings/admin endpoints", async () => {
    expect(http.defaults.withCredentials).toBe(true);

    const postSpy = jest
      .spyOn(http, "post")
      .mockResolvedValueOnce({ success: true, user: { id: "u1" } })
      .mockResolvedValueOnce({ success: true, seatsAvailable: 8 })
      .mockResolvedValueOnce({ success: true });
    const getSpy = jest
      .spyOn(http, "get")
      .mockResolvedValueOnce({ success: true, events: [] })
      .mockResolvedValueOnce({ success: true, bookings: [] });
    const putSpy = jest
      .spyOn(http, "put")
      .mockResolvedValueOnce({ success: true });

    await authApi.login({ email: "sam@example.com", password: "password123" });
    expect(postSpy).toHaveBeenNthCalledWith(1, "/api/auth/login", {
      email: "sam@example.com",
      password: "password123",
    });

    await eventsApi.book("evt-1", 2);
    expect(postSpy).toHaveBeenNthCalledWith(2, "/api/events/evt-1/book", {
      tickets: 2,
    });

    await bookingsApi.cancel("bkg-1");
    expect(postSpy).toHaveBeenNthCalledWith(3, "/api/bookings/bkg-1/cancel");

    await eventsApi.search({
      name: "  Jazz ",
      category: "concert",
      venue: "",
      minPrice: "10",
    });
    expect(getSpy).toHaveBeenNthCalledWith(1, "/api/events/search", {
      params: { name: "Jazz", category: "concert", minPrice: "10" },
    });

    await bookingsApi.mine();
    expect(getSpy).toHaveBeenNthCalledWith(2, "/api/bookings/me");

    await adminApi.updateEvent("evt-1", { price: 50 });
    expect(putSpy).toHaveBeenCalledWith("/api/events/evt-1", { price: 50 });
  });

  // edge -> write edge: falls back to /api/events when search params are all empty
  test("edge -> falls back to /api/events when search filters are empty", async () => {
    const getSpy = jest
      .spyOn(http, "get")
      .mockResolvedValueOnce({ success: true, events: [] });

    await eventsApi.search({ name: "   ", venue: "", category: undefined });
    expect(getSpy).toHaveBeenCalledWith("/api/events");
  });

  // edge -> write edge: normalizes response interceptor errors and express-validator errors into ApiError
  test("edge -> normalizes API validation errors and network errors into ApiError", async () => {
    expect(
      extractErrorMessage(
        { errors: [{ msg: "Password must be at least 8 characters" }] },
        "Fallback",
      ),
    ).toBe("Password must be at least 8 characters");
    expect(extractErrorMessage(null, "Request failed (502)")).toBe(
      "Request failed (502)",
    );

    const rejectedHandler = http.interceptors.response.handlers[0].rejected;

    await expect(
      rejectedHandler({
        response: {
          status: 400,
          data: { errors: [{ msg: "Event date must be in the future" }] },
        },
      }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      message: "Event date must be in the future",
    });

    await expect(rejectedHandler(new Error("Network Error"))).rejects.toEqual(
      expect.objectContaining({
        name: "ApiError",
        status: 0,
      }),
    );

    const err = new ApiError("Forbidden", 403);
    expect(err.status).toBe(403);
  });
});
