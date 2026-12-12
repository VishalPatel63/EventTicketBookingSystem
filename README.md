# Ticketly — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with the **MERN Stack** (MongoDB, Express.js, React, Node.js) and Tailwind CSS, developed following Test-Driven Development (TDD) principles.

Ticketly allows guests to browse, search, and filter upcoming events, registered users to book and manage digital e-ticket passes, and administrators to create, update, delete, and manage event seat inventory.

---
### 4. Demo / Test Credentials

If you have run the database seed script (or are testing the deployed live preview), you can log in using the following test accounts:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin** | `vp1088124@gmail.com` | `Vishal6391044@` | Create, edit, delete events, and allocate seats |
| **User** | `vp6391044@gmail.com` | `Vishal6391044@` | Browse events, book tickets, and cancel own bookings |

> **Note:** On a fresh local database without seeded data, you can create a new account directly via the **Sign up** modal on the homepage (new registrations default to the `user` role).

## Table of Contents
- [Features & Business Rules](#features--business-rules)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Local Setup & Installation](#local-setup--installation)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)
- [Test Report](#test-report)
- [My AI Usage](#my-ai-usage)

---

## Features & Business Rules

### User & Guest Capabilities
- **Public Event Storefront:** Browse all upcoming events on the homepage with category pills (`Concert`, `Conference`, `Sports`, `Theatre`), keyword search, date-range filters, price-range presets, and sorting.
- **Seamless Auth-to-Booking Flow:** Guests can explore all events freely; clicking **Book now** prompts login/registration and automatically resumes the selected event booking.
- **Smart Ticket Booking:** Interactive ticket stepper with real-time total calculation. Booking is disabled automatically for sold-out or past events.
- **Digital E-Ticket Passes ("My Bookings"):** View confirmed and cancelled bookings with ticket stub visuals, live countdowns, and one-click cancellation (allowed only before the event starts, restoring cancelled seats back to event inventory).

### Admin Capabilities
- **Event Management Dashboard:** View real-time inventory metrics, search events via keyboard shortcut (`/` or `Ctrl+K`), and filter by category.
- **CRUD Operations & Image Upload:** Create, update, and delete events with unique event code enforcement (`CON-LIVE-213`, etc.), auto-code generator, and drag-and-drop cover banner uploads.
- **Dynamic Seat Allocation:** Add extra seats to existing events (`POST /api/events/:id/add-seats`) without recreating the event.

### Enforced Domain Rules
1. **Unique Event Code:** Duplicate event codes are rejected on both creation and update.
2. **Valid Ticket Count:** Ticket quantity must be a whole number $\ge 1$ and $\le$ available seats.
3. **No Past Event Bookings:** Events whose `date_time` has passed cannot be booked.
4. **Immutable Price Snapshot:** Each booking stores the `total_price` calculated at the time of booking (`ticket_price * tickets`).
5. **Single Cancellation Policy:** Only the booking owner can cancel a booking prior to the event start time; duplicate cancellations are rejected.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, `react-hook-form`, `react-toastify`, `react-icons` (Lucide)
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Authentication & File Handling:** JSON Web Tokens (`JWT`), `bcryptjs`, `Multer`
- **Testing:** Jest / Vitest, Supertest (Backend API & Business Logic TDD)

---

## Project Architecture

```text
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # AuthModal, BookingModal, BookingCard, EventCard, EventForm, EventList, AppHeader
│   │   ├── pages/           # EventsPage, BookingsPage, AdminPage
│   │   ├── services/        # API client wrapper with JWT header injection
│   │   └── utils/           # Formatting & error extraction helpers
├── server/                  # Express + MongoDB backend
│   ├── controllers/         # authController, eventController, bookingController
│   ├── middleware/          # JWT authentication, adminOnly guard, Multer image upload
│   ├── models/              # User, Event, Booking Mongoose schemas
│   ├── routes/              # authRoutes, eventRoutes, bookingRoutes
│   ├── services/            # Core business logic & validation
│   └── tests/               # Unit & integration test suites
├── prompts/                 # Unedited AI conversation logs used during development
└── README.md

#Local Setup & Installation
Prerequisites
Node.js (v18+ recommended)

MongoDB (Local MongoDB instance or MongoDB Atlas URI)

npm or yarn

2. Backend Setup
Navigate to the backend directory (or root if backend is at root—adjust path as needed) and install dependencies:
cd server
npm install

Method,Endpoint,Access,Description
POST,/api/auth/register,Public,Register a new user account
POST,/api/auth/login,Public,Authenticate user and return JWT

Method,Endpoint,Access,Description
GET,/api/events,Public,List all upcoming events
GET,/api/events/search,Public,"Filter by search, category, from, to, minPrice, maxPrice"
GET,/api/events/admin,Admin,List all managed events (including past/sold-out)
POST,/api/events,Admin,Create a new event with cover banner upload
PUT,/api/events/:id,Admin,Update event details
DELETE,/api/events/:id,Admin,Delete an event
POST,/api/events/:id/add-seats,Admin,"Increment available seats ({ ""seats"": 50 })"

Method,Endpoint,Access,Description
POST,/api/events/:id/book,User,"Book tickets ({ ""tickets"": 2 }) and decrement available seats"
GET,/api/bookings/me,User,Retrieve logged-in user's booking history
POST,/api/bookings/:id/cancel,User,Cancel an upcoming booking and restore seats


