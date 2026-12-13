import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthContext } from "../../auth/hooks/useAuth";
import { AdminProvider } from "../admin.context";
import { adminApi } from "../services/admin.api";
import { AdminPage } from "./AdminPage";

jest.mock("../services/admin.api", () => ({
  adminApi: {
    listEvents: jest.fn(),
    createEvent: jest.fn(),
    updateEvent: jest.fn(),
    deleteEvent: jest.fn(),
    addSeats: jest.fn(),
  },
}));

const SAMPLE_EVENT = {
  _id: "evt-1",
  eventCode: "SUMMER-2027",
  name: "Summer Concert",
  venue: "Central Hall",
  category: "concert",
  date: "2027-07-12T19:30:00.000Z",
  price: 45,
  seatsAvailable: 100,
};

function renderAdminPage() {
  return render(
    <AuthContext.Provider value={{ expireSession: jest.fn() }}>
      <AdminProvider>
        <AdminPage />
      </AdminProvider>
    </AuthContext.Provider>,
  );
}

describe("AdminPage", () => {
  // basic -> write basic test: creates a new event with separate date and time fields and adds seats
  test("basic -> creates an event with date/time and adds seats", async () => {
    const user = userEvent.setup();
    adminApi.listEvents.mockResolvedValueOnce({ success: true, events: [] });
    adminApi.createEvent.mockResolvedValueOnce({
      success: true,
      event: SAMPLE_EVENT,
    });
    adminApi.addSeats.mockResolvedValueOnce({
      success: true,
      event: { ...SAMPLE_EVENT, seatsAvailable: 125 },
    });

    renderAdminPage();

    expect(await screen.findByText("No upcoming events")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^New event$/i }));
    await user.type(screen.getByLabelText(/Event code/i), "summer-2027");
    await user.type(screen.getByLabelText(/Category/i), "concert");
    await user.type(screen.getByLabelText(/Event title/i), "Summer Concert");
    await user.type(screen.getByLabelText(/Venue/i), "Central Hall");
    await user.type(screen.getByLabelText(/^Date$/i), "2027-07-12");
    await user.clear(screen.getByLabelText(/^Time$/i));
    await user.type(screen.getByLabelText(/^Time$/i), "19:30");
    await user.type(screen.getByLabelText(/Price/i), "45");
    await user.type(screen.getByLabelText(/Initial seats/i), "100");
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: /^Create event$/i,
      }),
    );

    await waitFor(() => {
      expect(adminApi.createEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          eventCode: "SUMMER-2027",
          name: "Summer Concert",
          venue: "Central Hall",
          category: "concert",
          price: 45,
          seatsAvailable: 100,
          date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T.*Z$/),
        }),
      );
    });

    expect(await screen.findByText("Summer Concert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /\+ Add seats/i }));
    await user.click(screen.getByRole("button", { name: /^Add seats$/i }));

    await waitFor(() => {
      expect(adminApi.addSeats).toHaveBeenCalledWith("evt-1", 25);
    });

    expect(await screen.findByText("125 seats left")).toBeInTheDocument();
  });

  // basic -> write basic test: updates event fields and deletes an event with confirmation
  test("basic -> updates and deletes an existing event", async () => {
    const user = userEvent.setup();
    adminApi.listEvents.mockResolvedValueOnce({
      success: true,
      events: [SAMPLE_EVENT],
    });
    adminApi.updateEvent.mockResolvedValueOnce({
      success: true,
      event: { ...SAMPLE_EVENT, price: 60 },
    });
    adminApi.deleteEvent.mockResolvedValueOnce({ success: true });

    renderAdminPage();

    expect(await screen.findByText("Summer Concert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Edit$/i }));
    await user.clear(screen.getByLabelText(/Price/i));
    await user.type(screen.getByLabelText(/Price/i), "60");
    await user.click(screen.getByRole("button", { name: /Save changes/i }));

    await waitFor(() => {
      expect(adminApi.updateEvent).toHaveBeenCalledWith("evt-1", { price: 60 });
    });

    await user.click(screen.getByRole("button", { name: /^Delete$/i }));
    await user.click(screen.getByRole("button", { name: /^Confirm$/i }));

    await waitFor(() => {
      expect(adminApi.deleteEvent).toHaveBeenCalledWith("evt-1");
    });

    expect(await screen.findByText("No upcoming events")).toBeInTheDocument();
  });

  // edge -> write edge: blocks past dates on create, unchanged submits on edit, and invalid seat counts
  test("edge -> validates past event date, unchanged edit form, and invalid seat count", async () => {
    const user = userEvent.setup();
    adminApi.listEvents.mockResolvedValueOnce({
      success: true,
      events: [SAMPLE_EVENT],
    });

    renderAdminPage();

    expect(await screen.findByText("Summer Concert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^New event$/i }));
    await user.type(screen.getByLabelText(/Category/i), "concert");
    await user.type(screen.getByLabelText(/Event title/i), "Old Event");
    await user.type(screen.getByLabelText(/Venue/i), "Hall");
    await user.type(screen.getByLabelText(/^Date$/i), "2020-01-01");
    await user.type(screen.getByLabelText(/Price/i), "10");
    await user.type(screen.getByLabelText(/Initial seats/i), "10");
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: /^Create event$/i,
      }),
    );

    expect(
      await screen.findByText(/Event date and time must be in the future/i),
    ).toBeInTheDocument();
    expect(adminApi.createEvent).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /^Cancel$/i }));
    await user.click(screen.getByRole("button", { name: /^Edit$/i }));
    await user.click(screen.getByRole("button", { name: /Save changes/i }));

    expect(await screen.findByText(/No fields were changed/i)).toBeInTheDocument();
    expect(adminApi.updateEvent).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /^Cancel$/i }));
    await user.click(screen.getByRole("button", { name: /\+ Add seats/i }));
    await user.clear(screen.getByLabelText(/Additional seats/i));
    await user.type(screen.getByLabelText(/Additional seats/i), "0");
    await user.click(screen.getByRole("button", { name: /^Add seats$/i }));

    expect(
      await screen.findByText(/positive whole number of seats/i),
    ).toBeInTheDocument();
    expect(adminApi.addSeats).not.toHaveBeenCalled();
  });
});
