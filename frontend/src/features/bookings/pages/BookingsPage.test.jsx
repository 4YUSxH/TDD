import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthContext } from "../../auth/hooks/useAuth";
import { BookingsProvider } from "../bookings.context";
import { bookingsApi } from "../services/bookings.api";
import { BookingsPage } from "./BookingsPage";

jest.mock("../services/bookings.api", () => ({
  bookingsApi: {
    mine: jest.fn(),
    cancel: jest.fn(),
  },
}));

const FUTURE_BOOKING = {
  _id: "bkg-1",
  status: "confirmed",
  tickets: 2,
  totalPrice: 90,
  createdAt: "2026-12-12T10:10:00.000Z",
  event: {
    _id: "evt-1",
    eventCode: "SUMMER-2027",
    name: "Summer Concert",
    venue: "Central Hall",
    category: "concert",
    date: "2027-07-12T19:30:00.000Z",
  },
};

const PAST_BOOKING = {
  _id: "bkg-2",
  status: "confirmed",
  tickets: 1,
  totalPrice: 40,
  createdAt: "2020-01-01T08:00:00.000Z",
  event: {
    _id: "evt-2",
    eventCode: "WINTER-2020",
    name: "Winter Recital",
    venue: "Old Hall",
    category: "concert",
    date: "2020-02-01T19:00:00.000Z",
  },
};

const DELETED_EVENT_BOOKING = {
  _id: "bkg-3",
  status: "confirmed",
  tickets: 1,
  totalPrice: 25,
  createdAt: "2026-12-10T08:00:00.000Z",
  event: null,
};

function renderBookingsPage() {
  return render(
    <AuthContext.Provider value={{ expireSession: jest.fn() }}>
      <BookingsProvider>
        <BookingsPage onBrowseEvents={jest.fn()} />
      </BookingsProvider>
    </AuthContext.Provider>,
  );
}

describe("BookingsPage", () => {
  // basic -> write basic test: lists bookings and cancels a confirmed future booking after inline confirmation
  test("basic -> displays bookings and cancels confirmed future booking", async () => {
    const user = userEvent.setup();
    bookingsApi.mine.mockResolvedValueOnce({
      success: true,
      bookings: [FUTURE_BOOKING],
    });
    bookingsApi.cancel.mockResolvedValueOnce({
      success: true,
      booking: { ...FUTURE_BOOKING, status: "cancelled" },
    });

    renderBookingsPage();

    expect(await screen.findByText("Summer Concert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Cancel$/i }));
    await user.click(screen.getByRole("button", { name: /Confirm cancel/i }));

    await waitFor(() => {
      expect(bookingsApi.cancel).toHaveBeenCalledWith("bkg-1");
    });

    expect(
      await screen.findByText(/Booking cancelled and seats returned/i),
    ).toBeInTheDocument();
  });

  // edge -> write edge: hides Cancel button when event started or event was deleted
  test("edge -> handles past events and deleted events without Cancel button", async () => {
    bookingsApi.mine.mockResolvedValueOnce({
      success: true,
      bookings: [PAST_BOOKING, DELETED_EVENT_BOOKING],
    });

    renderBookingsPage();

    expect(await screen.findByText("Winter Recital")).toBeInTheDocument();
    expect(screen.getByText("Event no longer listed")).toBeInTheDocument();
    expect(screen.getByText("Event started")).toBeInTheDocument();
    expect(screen.getByText("Cannot cancel")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Cancel$/i })).toBeNull();
  });
});
