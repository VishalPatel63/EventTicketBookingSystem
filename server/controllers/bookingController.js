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
};