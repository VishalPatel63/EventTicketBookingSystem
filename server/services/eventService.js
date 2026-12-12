

const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const HttpError = require('../utils/httpError');


function toNumber(value) {
  if (typeof value === 'string') {
    return value.trim() === '' ? Number.NaN : Number(value);
  }
  return value;
}

const isNonEmptyText = (value) => typeof value === 'string' && value.trim() !== '';


const escapeRegex = (text) => text.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parsePrice(value, label) {
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0) {
    throw new HttpError(400, `Invalid ${label} price`);
  }
  return price;
}



function parseEventInput(body, allowPastDate = false) {
  const input = body && typeof body === 'object' ? body : {};
  const { eventCode, name, venue, category, dateTime } = input;

  const ticketPrice = toNumber(input.ticketPrice);
  const seatsAvailable = toNumber(input.seatsAvailable);
  const parsedDate = typeof dateTime === 'string' ? new Date(dateTime) : new Date(Number.NaN);

  const isValidPrice =
    typeof ticketPrice === 'number' && Number.isFinite(ticketPrice) && ticketPrice >= 0;
  const isValidSeats =
    typeof seatsAvailable === 'number' && Number.isInteger(seatsAvailable) && seatsAvailable >= 0;

  const isValid =
    isNonEmptyText(eventCode) &&
    isNonEmptyText(name) &&
    isNonEmptyText(venue) &&
    isNonEmptyText(category) &&
    !Number.isNaN(parsedDate.getTime()) &&
    isValidPrice &&
    isValidSeats;

  if (!isValid) {
    throw new HttpError(
      400,
      'Provide event code, name, venue, category, valid date, non-negative ticket price, and whole-number seats'
    );
  }

  if (!allowPastDate && parsedDate.getTime() <= Date.now()) {
    throw new HttpError(400, 'Event date and time must be in the future');
  }

  return {
    eventCode: eventCode.trim().toUpperCase(),
    name: name.trim(),
    venue: venue.trim(),
    category: category.trim().toLowerCase(),
    dateTime: parsedDate.toISOString(),
    ticketPrice,
    seatsAvailable,
  };
}


async function createEvent(input) {
  const event = await Event.create(input);
  return event.toObject();
}

// ---------- Search / list ----------

async function findUpcomingEvents(filters = {}) {
  const query = { dateTime: { $gt: new Date() } };


  if (isNonEmptyText(filters.search)) {
    const pattern = escapeRegex(filters.search);
    query.$or = [
      { name: { $regex: pattern, $options: 'i' } },
      { venue: { $regex: pattern, $options: 'i' } },
    ];
  }


  for (const field of ['name', 'venue']) {
    if (isNonEmptyText(filters[field])) {
      query[field] = { $regex: escapeRegex(filters[field]), $options: 'i' };
    }
  }

  if (isNonEmptyText(filters.category)) {
    query.category = filters.category.trim().toLowerCase();
  }

  // Date range
  for (const [param, operator] of [['from', '$gte'], ['to', '$lte']]) {
    const value = filters[param];
    if (typeof value !== 'string' || !value) continue;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new HttpError(400, `Invalid ${param} date`);
    }
    query.dateTime[operator] = date;
  }

  // Price range
  const { minPrice, maxPrice } = filters;
  if (minPrice !== undefined || maxPrice !== undefined) {
    const price = {};
    if (minPrice !== undefined) price.$gte = parsePrice(minPrice, 'minimum');
    if (maxPrice !== undefined) price.$lte = parsePrice(maxPrice, 'maximum');

    if (price.$gte !== undefined && price.$lte !== undefined && price.$gte > price.$lte) {
      throw new HttpError(400, 'Minimum price cannot exceed maximum price');
    }
    query.ticketPrice = price;
  }

  return Event.find(query).sort({ dateTime: 1 }).lean();
}

async function findManagedEvents() {
  return Event.find().sort({ dateTime: 1 }).lean();
}

async function updateEvent(id, input, imageUrl) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(404, 'Event not found');
  }

  const { totalSeats, ...changes } = input;

  const existing = await Event.findById(id);

  if (!existing) {
    throw new HttpError(404, 'Event not found');
  }

  if (totalSeats !== undefined) {
    const bookedSeats = existing.totalSeats - existing.seatsAvailable;

    if (totalSeats < bookedSeats) {
      throw new HttpError(
        400,
        `Cannot reduce capacity below ${bookedSeats} already booked seats`
      );
    }

    existing.totalSeats = totalSeats;
    existing.seatsAvailable = totalSeats - bookedSeats;
  }

  Object.assign(existing, changes);

  if (imageUrl) {
    existing.imageUrl = imageUrl;
  }

  await existing.save();

  return existing.toObject();
}

async function deleteEvent(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Event not found');

  const event = await Event.findById(id);
  if (!event) throw new HttpError(404, 'Event not found');

  if (await Booking.exists({ eventId: event._id })) {
    throw new HttpError(409, 'Events with booking records cannot be deleted');
  }

  await event.deleteOne();
}

module.exports = {
  parseEventInput,
  createEvent,
  findUpcomingEvents,
  findManagedEvents,
  updateEvent,
  deleteEvent,
};