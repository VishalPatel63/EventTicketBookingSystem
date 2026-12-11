

const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const HttpError = require('../utils/httpError');

const { Types } = mongoose;

async function bookEvent(userId, eventId, tickets) {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new HttpError(400, 'Tickets must be a whole number of at least 1');
  }
  if (!mongoose.isValidObjectId(eventId)) throw new HttpError(404, 'Event not found');


  const event = await Event.findOneAndUpdate(
    { _id: eventId, dateTime: { $gt: new Date() }, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
  );

  if (!event) {
  
    const existing = await Event.findById(eventId).lean();
    if (!existing) throw new HttpError(404, 'Event not found');
    if (existing.dateTime.getTime() <= Date.now()) {
      throw new HttpError(400, 'This event has already started or passed');
    }
    throw new HttpError(409, 'Requested tickets exceed available seats');
  }

  try {
    const booking = await Booking.create({
      userId: new Types.ObjectId(String(userId)),
      eventId: event._id,
      tickets,
      totalPrice: event.ticketPrice * tickets,
    });
    return { booking, event };
  } catch (error) {

    await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: tickets } });
    throw error;
  }
}

module.exports = { bookEvent };