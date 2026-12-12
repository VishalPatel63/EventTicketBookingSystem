const express = require('express');
const { listMyBookings, cancelMyBooking } = require('../controllers/bookingController');
const { authenticate } = require('../middleware/authenticate');
const { asyncHandler } = require('../utils/asyncHandler');
const { createBooking } = require('../controllers/bookingController');
const router = express.Router();

router.use(authenticate);

router.get('/me', asyncHandler(listMyBookings));
router.post('/:id/cancel', asyncHandler(cancelMyBooking));
router.post('/:id/book', asyncHandler(createBooking));

module.exports = router;