const { parseEventInput } = require('../services/eventService');
const HttpError = require('../utils/httpError');

const inOneDay = () => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

const validEvent = () => ({
  eventCode: ' ev-100 ',
  name: ' Rock Night ',
  venue: ' City Arena ',
  category: ' Concert ',
  dateTime: inOneDay(),
  ticketPrice: 500,
  seatsAvailable: 100,
});

function expectBadRequest(body, allowPastDate) {
  try {
    parseEventInput(body, allowPastDate);
  } catch (error) {
    expect(error).toBeInstanceOf(HttpError);
    expect(error.statusCode).toBe(400);
    return;
  }
  throw new Error('Expected parseEventInput to throw, but it did not');
}

describe('parseEventInput', () => {
  it('cleans up valid input', () => {
    const result = parseEventInput(validEvent());

    expect(result.eventCode).toBe('EV-100');
    expect(result.name).toBe('Rock Night');
    expect(result.venue).toBe('City Arena');
    expect(result.category).toBe('concert');
    expect(result.ticketPrice).toBe(500);
    expect(result.seatsAvailable).toBe(100);
    expect(typeof result.dateTime).toBe('string');
  });

  it('accepts price and seats sent as numeric strings', () => {
    const result = parseEventInput({ ...validEvent(), ticketPrice: '250', seatsAvailable: '40' });

    expect(result.ticketPrice).toBe(250);
    expect(result.seatsAvailable).toBe(40);
  });

  it.each(['eventCode', 'name', 'venue', 'category', 'dateTime', 'ticketPrice', 'seatsAvailable'])(
    'rejects a missing %s',
    (field) => {
      expectBadRequest({ ...validEvent(), [field]: undefined });
    }
  );

  it.each([
    ['blank name', { name: '   ' }],
    ['invalid date', { dateTime: 'not-a-date' }],
    ['negative price', { ticketPrice: -1 }],
    ['negative seats', { seatsAvailable: -5 }],
    ['fractional seats', { seatsAvailable: 2.5 }],
  ])('rejects %s', (_label, change) => {
    expectBadRequest({ ...validEvent(), ...change });
  });

  it('rejects a body that is not an object', () => {
    expectBadRequest(null);
  });

  it('rejects a past date', () => {
    expectBadRequest({ ...validEvent(), dateTime: '2020-01-01T10:00:00.000Z' });
  });

  it('allows a past date when explicitly permitted', () => {
    const result = parseEventInput({ ...validEvent(), dateTime: '2020-01-01T10:00:00.000Z' }, true);

    expect(result.dateTime).toBe('2020-01-01T10:00:00.000Z');
  });
});