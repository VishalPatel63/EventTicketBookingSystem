// server/routes/eventRoutes.js
const express = require('express');
const {
  addSeats, createEvent, editEvent, listEvents, listManagedEvents, removeEvent,
} = require('../controllers/eventController');
const { createBooking } = require('../controllers/bookingController');
const { authenticate, adminOnly } = require('../middleware/authenticate');
const { uploadEventImage } = require('../middleware/uploadEventImage');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);

router.get('/search', asyncHandler(listEvents));
router.get('/admin', adminOnly, asyncHandler(listManagedEvents));
router.get('/', asyncHandler(listEvents));
router.post('/', adminOnly, uploadEventImage.single('image'), asyncHandler(createEvent));
router.put('/:id', adminOnly, uploadEventImage.single('image'), asyncHandler(editEvent));
router.delete('/:id', adminOnly, asyncHandler(removeEvent));
router.post('/:id/book', asyncHandler(createBooking));
router.post('/:id/add-seats', adminOnly, asyncHandler(addSeats));

module.exports = router;