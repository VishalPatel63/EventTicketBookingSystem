// server/utils/serialize.js
//
// Database ke documents ko API response ke format me badalta hai.

/** Event ko response format me badalta hai. */
function toEventDto(event) {
  return {
    id: String(event._id),
    event_code: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    image_url: event.imageUrl || null,
    date_time: new Date(event.dateTime).toISOString(),
    ticket_price: event.ticketPrice,
    seats_available: event.seatsAvailable,
  };
}

/**
 * Booking ko response format me badalta hai.
 * event null ho sakta hai (agar event ka record na mile), to us case me bhi crash nahi hota.
 */
function toBookingDto(booking, event) {
  const eventId = booking.eventId;
  // populate ke baad eventId me poora event hota hai, warna sirf id
  const eventReference =
    eventId && typeof eventId === 'object' && '_id' in eventId ? eventId._id : eventId;

  const hasEvent = Boolean(event);

  return {
    id: String(booking._id),
    event_id: String(eventReference),
    tickets: booking.tickets,
    total_price: booking.totalPrice,
    booked_at: new Date(booking.bookedAt).toISOString(),
    status: booking.status,
    event_name: hasEvent ? event.name : null,
    event_venue: hasEvent ? event.venue : null,
    event_date_time: hasEvent ? new Date(event.dateTime).toISOString() : null,
    event_category: hasEvent ? event.category : null,
    image_url: hasEvent ? event.imageUrl || null : null,
    ticket_price: hasEvent ? event.ticketPrice : null,
    // Frontend ke "Cancel" button ke liye: confirmed ho aur event shuru na hua ho
    can_cancel:
      booking.status === 'confirmed' && hasEvent && new Date(event.dateTime) > new Date(),
  };
}

/** Check karta hai ki value ek valid 24-character MongoDB id hai ya nahi. */
function isObjectId(value) {
  return /^[a-f\d]{24}$/i.test(String(value));
}

module.exports = { toEventDto, toBookingDto, isObjectId };