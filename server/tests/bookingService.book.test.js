const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const HttpError = require('../utils/httpError');
const { bookEvent } = require('../services/bookingService');

const ONE_DAY = 24 * 60 * 60 * 1000;
const userId = new mongoose.Types.ObjectId();

/** Database me seedha event banata hai (past event bhi, parseEventInput ke bina). */
function createEvent(overrides = {}) {
  return Event.create({
    eventCode: `EV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    name: 'Rock Night',
    venue: 'City Arena',
    category: 'concert',
    dateTime: new Date(Date.now() + ONE_DAY),
    ticketPrice: 500,
    seatsAvailable: 10,
    ...overrides,
  });
}

async function expectHttpError(promise, statusCode) {
  const error = await promise.then(() => null, (caught) => caught);
  expect(error).toBeInstanceOf(HttpError);
  expect(error.statusCode).toBe(statusCode);
}

async function seatsOf(event) {
  return (await Event.findById(event._id).lean()).seatsAvailable;
}

describe('bookEvent', () => {
  it('creates a confirmed booking with the total price', async () => {
    const event = await createEvent({ ticketPrice: 500 });

    const { booking } = await bookEvent(userId, String(event._id), 3);

    expect(booking.status).toBe('confirmed');
    expect(booking.tickets).toBe(3);
    expect(booking.totalPrice).toBe(1500);
    expect(String(booking.eventId)).toBe(String(event._id));
    expect(String(booking.userId)).toBe(String(userId));
    expect(booking.bookedAt).toBeInstanceOf(Date);
    expect(await Booking.countDocuments()).toBe(1);
  });

  it('returns the updated event', async () => {
    const event = await createEvent({ seatsAvailable: 10 });

    const result = await bookEvent(userId, String(event._id), 4);

    expect(result.event.seatsAvailable).toBe(6);
  });

  it('reduces the seats available by the number of tickets', async () => {
    const event = await createEvent({ seatsAvailable: 10 });

    await bookEvent(userId, String(event._id), 4);

    expect(await seatsOf(event)).toBe(6);
  });

  it('allows booking all remaining seats', async () => {
    const event = await createEvent({ seatsAvailable: 2 });

    await bookEvent(userId, String(event._id), 2);

    expect(await seatsOf(event)).toBe(0);
  });

  it.each([0, -1, 1.5, '2', null, undefined, Number.NaN])(
    'rejects %p tickets with 400 and changes nothing',
    async (badTickets) => {
      const event = await createEvent({ seatsAvailable: 10 });

      await expectHttpError(bookEvent(userId, String(event._id), badTickets), 400);

      expect(await seatsOf(event)).toBe(10);
      expect(await Booking.countDocuments()).toBe(0);
    }
  );

  it('rejects more tickets than seats available with 409 and changes nothing', async () => {
    const event = await createEvent({ seatsAvailable: 3 });

    await expectHttpError(bookEvent(userId, String(event._id), 4), 409);

    expect(await seatsOf(event)).toBe(3);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('rejects a sold out event with 409', async () => {
    const event = await createEvent({ seatsAvailable: 0 });

    await expectHttpError(bookEvent(userId, String(event._id), 1), 409);
  });

  it('rejects an event that has already started with 400', async () => {
    const event = await createEvent({
      dateTime: new Date(Date.now() - 60 * 1000),
      seatsAvailable: 10,
    });

    await expectHttpError(bookEvent(userId, String(event._id), 1), 400);

    expect(await seatsOf(event)).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('returns 404 for an event that does not exist', async () => {
    await expectHttpError(bookEvent(userId, String(new mongoose.Types.ObjectId()), 1), 404);
  });

  it('returns 404 for an invalid event id', async () => {
    await expectHttpError(bookEvent(userId, 'not-an-id', 1), 404);
  });

  it('never sells more seats than exist when two people book the last seat together', async () => {
    const event = await createEvent({ seatsAvailable: 1 });

    const results = await Promise.allSettled([
      bookEvent(userId, String(event._id), 1),
      bookEvent(new mongoose.Types.ObjectId(), String(event._id), 1),
    ]);

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(await seatsOf(event)).toBe(0);
    expect(await Booking.countDocuments()).toBe(1);
  });
});