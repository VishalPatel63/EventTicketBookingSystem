// Har error ko sahi status code ke saath JSON response me badalta hai.
// Ye middleware sabse last me lagta hai, aur 4 parameters hone zaroori hain.

const multer = require('multer');
const HttpError = require('../utils/httpError');

const MONGO_DUPLICATE_KEY_ERROR = 11000;

exports.errorHandler = (error, req, res, next) => {
  // Image upload ki galtiyan
  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Event image must be 5 MB or smaller'
        : 'Only one event image can be uploaded';
    return res.status(400).json({ error: message });
  }

  // Hamare apne errors (400, 401, 403, 404, 409 waghera)
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ error: error.message });
  }

  // Duplicate key (email ya event code dobara use hua)
  if (error?.code === MONGO_DUPLICATE_KEY_ERROR) {
    const field = Object.keys(error.keyPattern || {})[0];
    const message = field === 'email' ? 'Email already registered' : 'Event code already exists';
    return res.status(409).json({ error: message });
  }

  // Galat id ya mongoose validation fail
  if (error?.name === 'CastError' || error?.name === 'ValidationError') {
    return res.status(400).json({ error: error.message });
  }

  // Bheji gayi JSON body kharab hai
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must contain valid JSON' });
  }

  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
};