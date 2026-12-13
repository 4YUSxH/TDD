# GATHER — Event Ticket Booking System

A full-stack Event Ticket Booking System built with a Test-Driven Development (TDD) workflow. Users can register, sign in, browse and search upcoming events, book tickets, and cancel confirmed bookings before an event starts. Administrators can create, update, and delete events and add ticket inventory.

---

## Key Features

- **Authentication & Role-Based Access**
  - User registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) backed by HTTP-only JWT cookies (`token`) and `bcryptjs` password hashing.
  - Session restoration via `GET /api/auth/me` and protected UI routes (`user` and `admin` roles).
- **Upcoming Events & Search**
  - Displays upcoming events sorted soonest first (`GET /api/events`).
  - Filter and search (`GET /api/events/search`) by event title, venue, category, date range (`startDate`, `endDate`), and price range (`minPrice`, `maxPrice`).
- **Ticket Booking & Cancellation**
  - Interactive booking modal with live total calculation and seat availability validation (`POST /api/events/:id/book`).
  - Atomic seat reservation in MongoDB to prevent overselling; the **Book** button is automatically disabled for sold-out or already-started events.
  - **My Bookings** view (`GET /api/bookings/me`) with status filtering (`All`, `Confirmed`, `Cancelled`) and inline-confirmed cancellation (`POST /api/bookings/:id/cancel`) that restores seats before an event begins.
- **Admin Event & Inventory Management**
  - Dedicated **Manage Events** view for `admin` accounts to create events (`POST /api/events`), update event details (`PUT /api/events/:id`), add seats (`POST /api/events/:id/add-seats`), and delete events (`DELETE /api/events/:id`).

---

## Screenshots

### Authentication (Sign In & Register)
![Authentication Page](screenshots/auth_page.png)

### Upcoming Events & Ticket Booking
![Event Booking Modal](screenshots/user_event_book.png)

### Search & Filtering
![Event Search and Filter](screenshots/search.png)

### Admin — Manage Events
![Admin Events Dashboard](screenshots/admin_page.png)

### Admin — Create Event Modal
![Admin Create Event Modal](screenshots/new_event_add_admin_page.png)

---

## Tech Stack & Architecture

### Backend (`backend/`)
- **Runtime & Framework**: Node.js (ESM), Express 5
- **Database**: MongoDB with Mongoose
- **Auth & Validation**: `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `express-validator`
- **Testing**: Jest, Supertest, `mongodb-memory-server`

### Frontend (`frontend/`)
- **Framework & Styling**: React 19, Vite 8, Tailwind CSS v4
- **HTTP & State**: Axios (`withCredentials: true` + centralized response error interceptor) and React Context
- **Testing**: Jest (`jsdom`), React Testing Library, `@testing-library/user-event`, Babel
- **4-Layer Feature-Based Architecture**:

```text
frontend/src/
├── app/                         # Application shell, routes, providers, global styles
│   ├── App.jsx
│   ├── app.context.jsx
│   ├── app.routes.jsx
│   └── index.css
├── features/                    # Domain features (pages, components, hooks, context, services)
│   ├── admin/
│   │   ├── components/          # AdminEventRow, EventFormModal, AddSeatsModal
│   │   ├── hooks/               # useAdminEvents
│   │   ├── pages/               # AdminPage (+ AdminPage.test.jsx)
│   │   ├── services/            # admin.api.js (Axios)
│   │   └── admin.context.jsx
│   ├── auth/
│   │   ├── components/          # Protected, AuthShell
│   │   ├── hooks/               # useAuth
│   │   ├── pages/               # Login, Register (+ AuthPages.test.jsx)
│   │   ├── services/            # auth.api.js (Axios)
│   │   └── auth.context.jsx
│   ├── bookings/
│   │   ├── components/          # BookingCard
│   │   ├── hooks/               # useBookings
│   │   ├── pages/               # BookingsPage (+ BookingsPage.test.jsx)
│   │   ├── services/            # bookings.api.js (Axios)
│   │   └── bookings.context.jsx
│   └── events/
│       ├── components/          # EventCard, EventFilters, BookTicketsModal
│       ├── hooks/               # useEvents
│       ├── pages/               # EventsPage (+ EventsPage.test.jsx)
│       ├── services/            # events.api.js (Axios)
│       ├── events.constants.js
│       └── events.context.jsx
└── shared/                      # Cross-feature utilities, Axios instance, shared UI
    ├── components/              # Navbar
    ├── services/                # http.js (+ http.test.js)
    └── utils/                   # format.js (+ format.test.js)
```

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB instance (local or Atlas URI)

### 1. Backend Setup

```powershell
cd backend
npm install
```

Create `backend/.env` with your MongoDB connection string and JWT secret:

```env
MONGO_URI=mongodb://127.0.0.1:27017/event-booking
JWT_SECRET=your_jwt_secret_here
```

Start the backend server (runs on `http://localhost:3000`):

```powershell
npm run dev
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

The Vite dev server starts on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:3000` so `httpOnly` `sameSite: "strict"` authentication cookies work seamlessly in development.

---

## API Reference

Full request/response examples and validation rules are documented in:
- [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md)
- [docs/EVENT_TICKET_BOOKING_BUILD_FLOW.md](docs/EVENT_TICKET_BOOKING_BUILD_FLOW.md)

| Area | Method & Path | Access |
| --- | --- | --- |
| Health | `GET /api/health` | Public |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| Auth | `GET /api/auth/me` | Signed in |
| Events | `GET /api/events`, `GET /api/events/search`, `POST /api/events/:id/book` | Signed in |
| Events | `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats` | Admin |
| Bookings | `GET /api/bookings/me`, `POST /api/bookings/:id/cancel` | Signed in / Owner |

---

## Testing & Verification

### Backend Tests (Jest + Supertest + MongoDB Memory Server)

```powershell
cd backend
npm test
```

![Backend Test Results](screenshots/backend_tests.png)

### Frontend Tests, Lint & Build (Jest + React Testing Library + Vite)

```powershell
cd frontend
npm test
npm run lint
npm run build
```

![Frontend Test Results](screenshots/frontend_test.png)

---

## My AI Usage

### AI Tools Used
- **ChatGPT** — Used during early backend planning and Test-Driven Development (TDD) design (see saved prompt logs in `prompts/chatgpt/`).
- **GitHub Copilot** — Used inside the IDE for inline code completion, Express/Jest boilerplate, and accelerating repetitive test assertions (`prompts/copilot/`).
- **Gemini (Antigravity)** — Used for building the React + Tailwind CSS frontend, restructuring the codebase into a 4-layer feature-based architecture with Axios and React Context, diagnosing UI/validation bugs, and generating the Jest + React Testing Library test suite and documentation.

### How I Used Them
1. **TDD Workflow & Backend Edge Cases**: I used ChatGPT and GitHub Copilot to design registration, login, and `/me` test matrices first—separating basic happy-path cases from edge cases such as duplicate emails, invalid MongoDB IDs, concurrency/seat-inventory guards, and authorization boundaries (`prompts/chatgpt/01-registration-tdd.md`, `02-login-tdd.md`, `03-getme-tdd.md`).
2. **API Contract Alignment**: I referenced `docs/API_ENDPOINTS.md` and backend validators with Gemini to ensure the frontend matched every backend constraint (for example, username rules, ISO 8601 future-date checks, partial `PUT` payloads excluding `seatsAvailable`, and `express-validator` error shapes).
3. **Frontend Design & Restructuring**: I asked Gemini to build a minimal, uncluttered Tailwind UI (`GATHER`) and then refactor it into a clean 4-layer architecture (`pages`, `components`, `hooks`/`context`, `services`) using a shared Axios instance with response error normalization and React Context providers instead of heavier Redux boilerplate.
4. **Debugging & Automated Frontend Testing**: When admins had trouble entering event dates due to a cramped `<input type="datetime-local">` field that stayed empty until all time segments were filled, AI-assisted inspection helped replace it with dedicated `Date` and `Time` inputs and `noValidate` inline error handling. I then used Gemini to write basic and edge-case Jest tests across shared utilities, Axios services, and all feature pages.

### Reflection on How AI Impacted My Workflow
- **Faster Iteration & Cleaner Structure**: AI dramatically shortened the time spent on scaffolding—especially setting up Babel/Jest for Vite, writing comprehensive test cases, and reorganizing flat components into a consistent 4-layer feature architecture without losing functionality.
- **Better Edge-Case Coverage**: Prompting explicitly for separate basic and edge test cases surfaced subtle scenarios early (such as deleted events in `My Bookings`, boundary timestamps for started events, and avoiding empty `PUT` payloads when no admin fields were edited).
- **Human Verification Still Essential**: AI suggestions were most effective when verified against actual tool output and runtime behavior. For instance, strict ESLint React hooks rules (`react-refresh/only-export-components`, `set-state-in-effect`), Vite proxy requirements for `sameSite: "strict"` cookies, and browser date-input quirks all required reviewing actual test/lint output and refining the implementation.
