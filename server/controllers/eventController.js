import { Event } from '../models/Event.js';
import { isObjectId, toEventDto } from '../utils/serialize.js';
import { addEventSeats } from '../services/bookingService.js';
import { deleteEvent, findManagedEvents, findUpcomingEvents, parseEventInput, updateEvent } from '../services/eventService.js';
import { getRouteParam } from '../utils/routeParam.js';
import { getUploadedImageUrl } from '../middleware/uploadEventImage.js';
import { removeUploadedImage } from '../utils/removeUploadedImage.js';
import { Event as EventModel } from '../models/Event.js';
export async function listEvents(req, res) {
    const events = await findUpcomingEvents(req.query);
    return res.json(events.map(toEventDto));
}
export async function listManagedEvents(_req, res) {
    const events = await findManagedEvents();
    return res.json(events.map(toEventDto));
}
export async function createEvent(req, res) {
    try {
        const event = await Event.create({
            ...parseEventInput(req.body),
            ...(req.file ? { imageUrl: getUploadedImageUrl(req.file.filename) } : {}),
        });
        return res.status(201).json(toEventDto(event));
    }
    catch (error) {
        if (req.file)
            await removeUploadedImage(getUploadedImageUrl(req.file.filename));
        throw error;
    }
}
export async function editEvent(req, res) {
    const id = getRouteParam(req, 'id');
    const existing = isObjectId(id) ? await EventModel.findById(id).select('imageUrl').lean() : null;
    let event;
    try {
        event = await updateEvent(id, parseEventInput(req.body, true), req.file ? getUploadedImageUrl(req.file.filename) : undefined);
    }
    catch (error) {
        if (req.file)
            await removeUploadedImage(getUploadedImageUrl(req.file.filename));
        throw error;
    }
    if (req.file && existing?.imageUrl) {
        try {
            await removeUploadedImage(existing.imageUrl);
        }
        catch (error) {
            console.error('Failed to remove replaced event image:', error);
        }
    }
    return res.json(toEventDto(event));
}
export async function removeEvent(req, res) {
    const id = getRouteParam(req, 'id');
    const existing = isObjectId(id) ? await EventModel.findById(id).select('imageUrl').lean() : null;
    await deleteEvent(id);
    if (existing?.imageUrl) {
        try {
            await removeUploadedImage(existing.imageUrl);
        }
        catch (error) {
            console.error('Failed to remove deleted event image:', error);
        }
    }
    return res.status(204).send();
}
export async function addSeats(req, res) {
    const event = await addEventSeats(getRouteParam(req, 'id'), req.body?.seats);
    return res.json(toEventDto(event));
}
