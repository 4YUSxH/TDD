import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "../../../shared/services/http";
import { AuthContext } from "../../auth/hooks/useAuth";
import { EventsProvider } from "../events.context";
import { eventsApi } from "../services/events.api";
import { EventsPage } from "./EventsPage";

jest.mock("../services/events.api", () => ({
  eventsApi: {
    list: jest.fn(),
    search: jest.fn(),
    book: jest.fn(),
  },
}));

const UPCOMING_EVENT = {
  _id: "evt-1",
  eventCode: "SUMMER-2027",
  name: "Summer Concert",
  venue: "Central Hall",
  category: "concert",
  date: "2027-07-12T19:30:00.000Z",
  price: 45,
  seatsAvailable: 10,
};

const SOLD_OUT_EVENT = {
  _id: "evt-2",
  eventCode: "JAZZ-2027",
  name: "Midnight Jazz",
  venue: "Blue Note",
  category: "concert",
  date: "2027-08-01T21:00:00.000Z",
  price: 30,
  seatsAvailable: 0,
};

const STARTED_EVENT = {
  _id: "evt-3",
  eventCode: "PAST-2020",
  name: "Opening Gala",
  venue: "Main Stage",
  category: "gala",
  date: "2020-01-01T18:00:00.000Z",
  price: 60,
  seatsAvailable: 25,
};

function renderEventsPage(onGoToBookings = jest.fn(), expireSession = jest.fn()) {
  return {
    onGoToBookings,
    expireSession,
    ...render(
      <AuthContext.Provider value={{ expireSession }}>
        <EventsProvider>
          <EventsPage onGoToBookings={onGoToBookings} />
        </EventsProvider>
      </AuthContext.Provider>,
    ),
  };
}

describe("EventsPage", () => {
  // basic -> write basic test: displays upcoming events, searches, and books tickets
  test("basic -> lists events, searches with filters, and books tickets", async () => {
    const user = userEvent.setup();
    eventsApi.list.mockResolvedValueOnce({
      success: true,
      events: [UPCOMING_EVENT],
    });
    eventsApi.search.mockResolvedValueOnce({
      success: true,
      events: [UPCOMING_EVENT],
    });
    eventsApi.book.mockResolvedValueOnce({
      success: true,
      booking: { totalPrice: 90 },
      seatsAvailable: 8,
    });

    renderEventsPage();

    expect(await screen.findByText("Summer Concert")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^Event$/i), "Summer");
    await user.click(screen.getByRole("button", { name: /^Search$/i }));

    await waitFor(() => {
      expect(eventsApi.search).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Summer" }),
      );
    });

    await user.click(screen.getByRole("button", { name: /^Book$/i }));
    await user.click(screen.getByRole("button", { name: /Increase tickets/i }));

    expect(screen.getByText("$90")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Confirm booking/i }));

    await waitFor(() => {
      expect(eventsApi.book).toHaveBeenCalledWith("evt-1", 2);
    });

    expect(
      await screen.findByText(/Confirmed 2 tickets for/i),
    ).toBeInTheDocument();
    expect(screen.getByText("8 seats left")).toBeInTheDocument();
  });

  // edge -> write edge: disables Book on sold-out and started events, and expires session on 401
  test("edge -> disables Book button when sold out or started and handles 401", async () => {
    eventsApi.list.mockResolvedValueOnce({
      success: true,
      events: [SOLD_OUT_EVENT, STARTED_EVENT],
    });

    renderEventsPage();

    expect(await screen.findByText("Midnight Jazz")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Sold out$/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /^Started$/i })).toBeDisabled();

    const expireSession = jest.fn();
    eventsApi.list.mockRejectedValueOnce(new ApiError("Unauthorized", 401));
    renderEventsPage(jest.fn(), expireSession);

    await waitFor(() => {
      expect(expireSession).toHaveBeenCalled();
    });
  });
});
