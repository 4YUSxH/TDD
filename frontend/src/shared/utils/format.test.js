import {
  canBookEvent,
  canCancelBooking,
  formatEventDate,
  formatEventTime,
  formatPrice,
  hasEventStarted,
  isEventSoldOut,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from "./format";

describe("format utilities", () => {
  // basic -> write basic test: formats standard positive whole and decimal prices
  test("basic -> formats positive prices as USD currency", () => {
    expect(formatPrice(45)).toBe("$45");
    expect(formatPrice(45.5)).toBe("$45.50");
  });

  // edge -> write edge: zero price renders Free and non-numeric falls back cleanly
  test("edge -> handles zero, nullish, and invalid prices", () => {
    expect(formatPrice(0)).toBe("Free");
    expect(formatPrice(null)).toBe("Free");
    expect(formatPrice("not-a-number")).toBe("$0.00");
  });

  // basic -> write basic test: formats valid ISO date and time strings
  test("basic -> formats valid ISO date and time", () => {
    const iso = "2027-07-12T19:30:00.000Z";
    expect(formatEventDate(iso)).toContain("2027");
    expect(formatEventTime(iso)).toMatch(/^\d{2}:\d{2}$/);
  });

  // edge -> write edge: handles missing or malformed date inputs without throwing
  test("edge -> handles missing or invalid dates safely", () => {
    expect(formatEventDate("")).toBe("Date TBA");
    expect(formatEventDate("invalid-date")).toBe("Invalid date");
    expect(formatEventTime("")).toBe("");
    expect(formatEventTime("invalid-date")).toBe("");
    expect(toLocalDateInputValue("bad")).toBe("");
    expect(toLocalTimeInputValue("bad")).toBe("");
  });

  // basic -> write basic test: converts ISO timestamp to local date and time input strings
  test("basic -> extracts YYYY-MM-DD and HH:MM for date/time inputs", () => {
    const sample = new Date(2027, 6, 12, 9, 5).toISOString();
    expect(toLocalDateInputValue(sample)).toBe("2027-07-12");
    expect(toLocalTimeInputValue(sample)).toBe("09:05");
  });

  // basic -> write basic test: identifies future bookable event vs started/sold-out event
  test("basic -> checks booking eligibility for upcoming vs started/sold-out events", () => {
    const now = new Date("2026-12-13T12:00:00.000Z").getTime();
    const upcoming = {
      date: "2027-07-12T19:30:00.000Z",
      seatsAvailable: 12,
    };
    const soldOut = {
      date: "2027-07-12T19:30:00.000Z",
      seatsAvailable: 0,
    };
    const started = {
      date: "2026-12-13T11:00:00.000Z",
      seatsAvailable: 12,
    };

    expect(canBookEvent(upcoming, now)).toBe(true);
    expect(canBookEvent(soldOut, now)).toBe(false);
    expect(canBookEvent(started, now)).toBe(false);
    expect(isEventSoldOut(soldOut)).toBe(true);
    expect(hasEventStarted(started.date, now)).toBe(true);
  });

  // edge -> write edge: event starting at the exact current timestamp counts as started, and null event cannot be booked
  test("edge -> treats boundary timestamp and null event as non-bookable", () => {
    const exactNow = new Date("2026-12-13T12:00:00.000Z").getTime();
    expect(hasEventStarted("2026-12-13T12:00:00.000Z", exactNow)).toBe(true);
    expect(
      canBookEvent(
        { date: "2026-12-13T12:00:00.000Z", seatsAvailable: 5 },
        exactNow,
      ),
    ).toBe(false);
    expect(canBookEvent(null, exactNow)).toBe(false);
  });

  // basic -> write basic test: allows cancelling confirmed booking for a future event
  test("basic -> allows cancelling confirmed future booking", () => {
    const now = new Date("2026-12-13T12:00:00.000Z").getTime();
    expect(
      canCancelBooking(
        {
          status: "confirmed",
          event: { date: "2027-01-10T18:00:00.000Z" },
        },
        now,
      ),
    ).toBe(true);
  });

  // edge -> write edge: disallows cancelling when already cancelled, event missing (deleted), or event already started
  test("edge -> blocks cancelling when cancelled, event deleted, or event started", () => {
    const now = new Date("2026-12-13T12:00:00.000Z").getTime();
    expect(
      canCancelBooking(
        {
          status: "cancelled",
          event: { date: "2027-01-10T18:00:00.000Z" },
        },
        now,
      ),
    ).toBe(false);
    expect(
      canCancelBooking({ status: "confirmed", event: null }, now),
    ).toBe(false);
    expect(
      canCancelBooking(
        {
          status: "confirmed",
          event: { date: "2026-12-13T12:00:00.000Z" },
        },
        now,
      ),
    ).toBe(false);
  });
});
