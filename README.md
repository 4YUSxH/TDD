# GATHER - Event Ticket Booking Platform

GATHER is a full-stack event booking application for discovering events, booking tickets, managing bookings, and administering event inventory. The React frontend communicates with an Express and MongoDB backend through authenticated REST API endpoints.

## Features

### User
- Register and log in with a secure account
- Browse upcoming events
- Search and filter events
- Book one or more tickets
- View personal bookings
- Cancel existing bookings
- Receive clear session-expiration and API error feedback

### Administrator
- View all events
- Create new events
- Update event details
- Delete events
- Add seats to an existing event
- Perform actions only when signed in with an admin account

## Tech Stack

### Frontend
- React 19
- Vite 8
- Tailwind CSS 4
- Axios
- Jest, React Testing Library, and Jest DOM

### Backend
- Node.js
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens
- bcryptjs
- cookie-parser
- express-validator
- Jest, Supertest, and mongodb-memory-server

## Project Structure

```text
TDD/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── validators/
│   ├── tests/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── features/
│   │   └── shared/
│   └── vite.config.js
└── screenshots/
```

## Getting Started

### Prerequisites
- Node.js and npm
- MongoDB, either local or hosted

### 1. Install the backend

```bash
cd backend
npm install
```

Create a `backend/.env` file:

```env
MONGO_URI=mongodb://127.0.0.1:27017/gather
JWT_SECRET=replace_with_a_long_random_secret
```

Start the API:

```bash
npm run dev
```

The backend runs at `http://localhost:3000`.

### 2. Install the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite normally serves the application at `http://localhost:5173`. During development, `/api` requests are proxied to `http://localhost:3000`.

For a separately hosted frontend or production deployment, set the frontend environment variable:

```env
VITE_API_BASE_URL=http://localhost:3000
```

## API Overview

### Health

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check that the API is running |

### Authentication

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | None | Register a user |
| POST | `/api/auth/login` | None | Log in and receive an authentication cookie |
| GET | `/api/auth/me` | Required | Return the current user |

### Events

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| GET | `/api/events` | Required | List upcoming events |
| GET | `/api/events/search` | Required | Search and filter events |
| POST | `/api/events/:id/book` | Required | Book tickets for an event |
| POST | `/api/events` | Admin | Create an event |
| PUT | `/api/events/:id` | Admin | Update an event |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/add-seats` | Admin | Add seats to an event |

### Bookings

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| GET | `/api/bookings/me` | Required | List the current user's bookings |
| POST | `/api/bookings/:id/cancel` | Required | Cancel a booking |

## Running Tests

### Backend tests

```bash
cd backend
npm test
```

The backend test suite covers authentication, event operations, and booking operations using an in-memory MongoDB database.

### Frontend tests

```bash
cd frontend
npm test
```

The frontend test suite uses Jest and React Testing Library to cover authentication, event browsing, booking, and admin workflows.

### Production frontend build

```bash
cd frontend
npm run build
```

## Screenshots

### Authentication

![Authentication page](screenshots/auth_page.png)

### Event Search

![Event search page](screenshots/search.png)

### User Ticket Booking

![Booking tickets](screenshots/user_event_book.png)

### Admin Page

![Admin event management](screenshots/admin_page.png)

### Add a New Event

![Create event form](screenshots/new_event_add_admin_page.png)

### Backend Test Results

![Backend test results](screenshots/backend_tests.png)

### Frontend Test Results

![Frontend test results](screenshots/frontend_test.png)

## My AI Usage

### AI tools used
- **GitHub Copilot** - used through VS Code and Copilot SDK for code exploration, implementation assistance, README documentation, debugging guidance, and test-oriented review.

No other external AI tool was used for this repository.

### How I used AI
- Used GitHub Copilot to analyze the existing backend routes, frontend providers, package scripts, and project structure before writing documentation.
- Used it to identify setup requirements such as `MONGO_URI`, `JWT_SECRET`, and `VITE_API_BASE_URL`.
- Used it to create a README that documents the actual application features, API endpoints, test commands, and screenshot assets rather than relying on assumptions.
- Used Copilot for concise drafting and consistency checks, including Markdown structure and route descriptions.

### Reflection on AI impact
AI made the documentation process faster by quickly mapping the codebase and organizing repetitive setup and API information. It reduced the time spent searching individual files and helped keep descriptions consistent across the README.

The AI output was treated as a draft and verified against the repository. Important details, such as port numbers, environment variables, authentication requirements, package scripts, and screenshot names, were confirmed from the source files before inclusion. This workflow made AI useful as a coding and documentation assistant while preserving responsibility for reviewing, correcting, and approving the final result.
