# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)
#UI of this Project look like
#Admin Pages
<img width="1863" height="877" alt="Screenshot 2026-12-12 142454" src="https://github.com/user-attachments/assets/5bd28530-d6b9-49d3-843c-2e998f3674f1" />
<img width="1863" height="876" alt="Screenshot 2026-12-12 142440" src="https://github.com/user-attachments/assets/63936368-48be-498b-9b86-f4db9c0682c8" />
#User Page
<img width="1862" height="876" alt="Screenshot 2026-12-12 142337" src="https://github.com/user-attachments/assets/5e2c6f98-a82a-4c23-83b9-8495f2e75651" />
<img width="1862" height="882" alt="Screenshot 2026-12-12 142255" src="https://github.com/user-attachments/assets/4253c9ab-b039-4207-a842-53e97f449f9c" />
<img width="1917" height="1020" alt="Screenshot 2026-12-12 142244" src="https://github.com/user-attachments/assets/de37fe6e-7992-44cd-a380-bb881e17a5fb" />
## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

### 4. Demo / Test Credentials

If you have run the database seed script (or are testing the deployed live preview), you can log in using the following test accounts:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@ticketly.com` | `Admin@123` | Create, edit, delete events, and allocate seats |
| **User** | `user@ticketly.com` | `User@123` | Browse events, book tickets, and cancel own bookings |

> **Note:** On a fresh local database without seeded data, you can create a new account directly via the **Sign up** modal on the homepage (new registrations default to the `user` role).

PS C:\Users\visha\OneDrive\Documents\Desktop\incubyteProject\EventTicketBookingSystem> cd server
PS C:\Users\visha\OneDrive\Documents\Desktop\incubyteProject\EventTicketBookingSystem\server> npm test

> server@1.0.0 test
> jest --runInBand

 PASS  tests/auth.login.test.js (5.791 s)
  ● Console

    console.error
      ◇ injected env (6) from .env

      1 | // require("dotenv").config();
    > 2 | require('dotenv').config();
        |                   ^
      3 |
      4 | function required(name){
      5 |     const value = process.env[name]?.trim();

      at W (node_modules/dotenv/dist/index.cjs:6:151)
      at Object.M [as configDotenv] (node_modules/dotenv/dist/index.cjs:6:1119)
      at Object.Y [as config] (node_modules/dotenv/dist/index.cjs:6:1226)
      at Object.config (config/env.js:2:19)
      at Object.require (app.js:5:17)
      at Object.require (tests/auth.login.test.js:3:13)

 PASS  tests/auth.register.test.js
  ● Console

    console.error
      ◇ injected env (6) from .env

      1 | // require("dotenv").config();
    > 2 | require('dotenv').config();
        |                   ^
      3 |
      4 | function required(name){
      5 |     const value = process.env[name]?.trim();

      at W (node_modules/dotenv/dist/index.cjs:6:151)
      at Object.M [as configDotenv] (node_modules/dotenv/dist/index.cjs:6:1119)
      at Object.Y [as config] (node_modules/dotenv/dist/index.cjs:6:1226)
      at Object.config (config/env.js:2:19)
      at Object.require (app.js:5:17)
      at Object.require (tests/auth.register.test.js:3:13)

 PASS  tests/bookingService.book.test.js
 PASS  tests/uploadEventImage.test.js
 PASS  tests/eventService.parse.test.js

Test Suites: 5 passed, 5 total
Tests:       57 passed, 57 total
Snapshots:   0 total
Time:        14.956 s, estimated 19 s
Ran all test suites.

# Ticketly — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with the **MERN Stack** (MongoDB, Express.js, React, Node.js) and Tailwind CSS, developed following Test-Driven Development (TDD) principles.

Ticketly allows guests to browse, search, and filter upcoming events, registered users to book and manage digital e-ticket passes, and administrators to create, update, delete, and manage event seat inventory.

---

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
└── README.md<img width="1863" height="877" alt="Screenshot 2026-12-12 142454" src="https://github.com/user-attachments/assets/80e1b328-a489-4ca7-af7e-723e73f7537f" />


