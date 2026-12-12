
const express = require('express');
const {
  addSeats,
  createEvent,
  editEvent,
  listEvents,
  listManagedEvents,
  removeEvent,
} = require('../controllers/eventController');
const { createBooking } = require('../controllers/bookingController');
const { authenticate, adminOnly } = require('../middleware/authenticate');
const { uploadEventImage } = require('../middleware/uploadEventImage');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.get('/search', asyncHandler(listEvents));
router.get('/', asyncHandler(listEvents));

router.get('/admin', authenticate, adminOnly, asyncHandler(listManagedEvents));
router.post('/', authenticate, adminOnly, uploadEventImage.single('image'), asyncHandler(createEvent));
router.put('/:id', authenticate, adminOnly, uploadEventImage.single('image'), asyncHandler(editEvent));
router.delete('/:id', authenticate, adminOnly, asyncHandler(removeEvent));
router.post('/:id/book', authenticate, asyncHandler(createBooking));
router.post('/:id/add-seats', authenticate, adminOnly, asyncHandler(addSeats));

module.exports = router;