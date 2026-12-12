const { randomUUID } = require('crypto');
const path = require('path');
const multer = require('multer');
const { uploadDirectory } = require('../config/uploads');
const HttpError = require('../utils/httpError');

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const IMAGE_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const uploadEventImage = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (_req, file, callback) => {
      callback(null, `${randomUUID()}${IMAGE_EXTENSIONS[file.mimetype]}`);
    },
  }),
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!IMAGE_EXTENSIONS[file.mimetype]) {
      return callback(new HttpError(400, 'Event image must be a JPEG, PNG, or WebP file'));
    }
    return callback(null, true);
  },
});

function getUploadedImageUrl(filename) {
  return `/uploads/${path.basename(filename)}`;
}

module.exports = { uploadEventImage, getUploadedImageUrl };