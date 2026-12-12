// server/controllers/bookingController.js
// Booking ke HTTP requests ko service tak pahunchata hai.

const { bookEvent, cancelBooking, getUserBookings } = require('../services/bookingService');
const { toBookingDto } = require('../utils/serialize');

/** POST /api/events/:id/book  ->  body: { "tickets": 2 } */
exports.createBooking = async (req, res) => {
  const { booking, event } = await bookEvent(req.user.id, req.params.id, req.body?.tickets);
  return res.status(201).json(toBookingDto(booking, event));
};

/** GET /api/bookings/me */
exports.listMyBookings = async (req, res) => {
  const bookings = await getUserBookings(req.user.id);
  // populate ke baad eventId me poora event hota hai
  return res.json(bookings.map((booking) => toBookingDto(booking, booking.eventId)));
};

/** POST /api/bookings/:id/cancel */
exports.cancelMyBooking = async (req, res) => {
  const { booking, event } = await cancelBooking(req.user.id, req.params.id);
  return res.json(toBookingDto(booking, event));
};  [server] TypeError: getUserBookings is not a function
[server]     at exports.listMyBookings (C:\Users\visha\OneDrive\Documents\Desktop\incubyteProject\EventTicketBookingSystem\server\controllers\bookingController.js:15:26)
[server]     at C:\Users\visha\OneDrive\Documents\Desktop\incubyteProject\EventTicketBookingSystem\server\utils\asyncHandler.js:4:21
[server]     at Layer.handleRequest (
The error means getUserBookings is not being exported correctly from bookingService.js, or its exported name doesn't match the imported name.

Your bookingController.js code looks correct, assuming the service exports all three functions.

1. Check server/services/bookingService.js
Make sure you have this function:

exports.getUserBookings = async (userId) => {
  return await Booking.find({ userId })
    .populate('eventId')
    .sort({ createdAt: -1 });
};

Also, make sure Booking is imported:

const Booking = require('../models/Booking');

2. Check your exports in bookingService.js
You should export all three functions:

exports.bookEvent = async (userId, eventId, tickets) => {
  // Your existing booking logic
};

exports.cancelBooking = async (userId, bookingId) => {
  // Your existing cancellation logic
};

exports.getUserBookings = async (userId) => {
  return await Booking.find({ userId })
    .populate('eventId')
    .sort({ createdAt: -1 });
};

3. Check your controller import
Your existing import is correct:

const {
  bookEvent,
  cancelBooking,
  getUserBookings
} = require('../services/bookingService');

4. Quick debugging
Temporarily add this in bookingController.js:

const bookingService = require('../services/bookingService');

console.log(bookingService);

If getUserBookings is missing from the output, the problem is definitely in bookingService.js exports.

One important thing: If you already have a getUserBookings function, don't create another one blindly.

Share your complete server/services/bookingService.js file. I'll identify the exact issue and fix it according to your existing Event Ticket Booking System architecture.

