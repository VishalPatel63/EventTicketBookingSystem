// server/controllers/eventController.js
const mongoose = require('mongoose');
const Event = require('../models/Event');
const { toEventDto } = require('../utils/serialize');
const  {addEventSeats}  = require('../services/bookingService');
const {
  createEvent: createEventRecord,
  deleteEvent,
  findManagedEvents,
  findUpcomingEvents,
  parseEventInput,
  updateEvent,
} = require('../services/eventService');
const { getUploadedImageUrl } = require('../middleware/uploadEventImage');
const { removeUploadedImage } = require('../utils/removeUploadedImage');

exports.listEvents = async (req, res) => {
  const events = await findUpcomingEvents(req.query);
  return res.json(events.map(toEventDto));
};

exports.listManagedEvents = async (_req, res) => {
  const events = await findManagedEvents();
  return res.json(events.map(toEventDto));
};

exports.createEvent = async (req, res) => {
  const imageUrl = req.file ? getUploadedImageUrl(req.file.filename) : undefined;

  try {
    const input = parseEventInput(req.body);
    const event = await createEventRecord(imageUrl ? { ...input, imageUrl } : input);
    return res.status(201).json(toEventDto(event));
  } catch (error) {
    // Event nahi bana to upload hui image ko hata do
    if (imageUrl) await removeUploadedImage(imageUrl);
    throw error;
  }
};

exports.editEvent = async (req, res) => {
  const { id } = req.params;
  const newImageUrl = req.file ? getUploadedImageUrl(req.file.filename) : undefined;
  const existing = mongoose.isValidObjectId(id)
    ? await Event.findById(id).select('imageUrl').lean()
    : null;

  let event;
  try {
    event = await updateEvent(id, parseEventInput(req.body, true), newImageUrl);
  } catch (error) {
    if (newImageUrl) await removeUploadedImage(newImageUrl);
    throw error;
  }

  // Nayi image lagi to purani image delete karo
  if (newImageUrl && existing?.imageUrl) {
    try {
      await removeUploadedImage(existing.imageUrl);
    } catch (error) {
      console.error('Failed to remove replaced event image:', error);
    }
  }

  return res.json(toEventDto(event));
};

exports.removeEvent = async (req, res) => {
  const { id } = req.params;
  const existing = mongoose.isValidObjectId(id)
    ? await Event.findById(id).select('imageUrl').lean()
    : null;

  await deleteEvent(id);

  if (existing?.imageUrl) {
    try {
      await removeUploadedImage(existing.imageUrl);
    } catch (error) {
      console.error('Failed to remove deleted event image:', error);
    }
  }

  return res.status(204).send();
};

exports.addSeats = async (req, res) => {
  const event = await addEventSeats(req.params.id, req.body?.seats);
  return res.json(toEventDto(event));
};