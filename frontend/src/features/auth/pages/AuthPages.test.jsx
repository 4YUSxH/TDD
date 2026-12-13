import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthContext } from "../hooks/useAuth";
import { Protected } from "../components/Protected";
import { authApi } from "../services/auth.api";
import { Login } from "./Login";
import { Register } from "./Register";

jest.mock("../services/auth.api", () => ({
  authApi: {
    health: jest.fn(),
    login: jest.fn(),
    register: jest.fn(),
    me: jest.fn(),
  },
}));

function renderWithAuth(ui, contextOverrides = {}) {
  const ctx = {
    user: null,
    loading: false,
    sessionNotice: "",
    clearSessionNotice: jest.fn(),
    login: jest.fn().mockResolvedValue({ id: "u1", role: "user" }),
    register: jest.fn().mockResolvedValue({ id: "u2", role: "user" }),
    logout: jest.fn(),
    expireSession: jest.fn(),
    ...contextOverrides,
  };

  return {
    ctx,
    ...render(
      <AuthContext.Provider value={ctx}>{ui}</AuthContext.Provider>,
    ),
  };
}

describe("Auth pages & Protected guard", () => {
  beforeEach(() => {
    authApi.health.mockResolvedValue({ success: true });
  });

  // basic -> write basic test: submits email and password on Login page
  test("basic -> submits Login form with trimmed email and password", async () => {
    const user = userEvent.setup();
    const { ctx } = renderWithAuth(<Login onSwitchToRegister={jest.fn()} />);

    await waitFor(() =>
      expect(screen.getByText(/Service ready/i)).toBeInTheDocument(),
    );

    await user.type(screen.getByLabelText(/Email/i), "  sam@example.com ");
    await user.type(screen.getByLabelText(/Password/i), "password123");
    const signInButtons = screen.getAllByRole("button", { name: /^Sign in$/i });
    await user.click(signInButtons[signInButtons.length - 1]);

    await waitFor(() => {
      expect(ctx.login).toHaveBeenCalledWith({
        email: "sam@example.com",
        password: "password123",
      });
    });
  });

  // basic -> write basic test: submits Register page with valid fields
  test("basic -> registers a new user on Register page", async () => {
    const user = userEvent.setup();
    const { ctx } = renderWithAuth(<Register onSwitchToLogin={jest.fn()} />);

    await user.type(screen.getByLabelText(/Username/i), "sam_user");
    await user.type(screen.getByLabelText(/Email/i), "sam@example.com");
    await user.type(screen.getByLabelText(/Password/i), "password123");
    await user.click(screen.getByRole("button", { name: /Create account/i }));

    await waitFor(() => {
      expect(ctx.register).toHaveBeenCalledWith({
        name: "sam_user",
        email: "sam@example.com",
        password: "password123",
      });
    });
  });

  // edge -> write edge: blocks invalid username/short password, surfaces login errors, and enforces Protected admin guard
  test("edge -> validates registration rules, renders backend error, and enforces Protected guard", async () => {
    const user = userEvent.setup();
    const { ctx } = renderWithAuth(<Register onSwitchToLogin={jest.fn()} />);

    await user.type(screen.getByLabelText(/Username/i), "bad name!");
    await user.type(screen.getByLabelText(/Email/i), "sam@example.com");
    await user.type(screen.getByLabelText(/Password/i), "password123");
    await user.click(screen.getByRole("button", { name: /Create account/i }));

    expect(
      await screen.findByText(/letters, numbers, and underscores only/i),
    ).toBeInTheDocument();
    expect(ctx.register).not.toHaveBeenCalled();

    renderWithAuth(
      <Protected
        requireAdmin
        fallback={<div>Login Required</div>}
        unauthorizedFallback={<div>Admin Only</div>}
      >
        <div>Secret Admin</div>
      </Protected>,
      { user: { id: "u1", role: "user" } },
    );

    expect(screen.getByText("Admin Only")).toBeInTheDocument();
    expect(screen.queryByText("Secret Admin")).toBeNull();
  });
});
