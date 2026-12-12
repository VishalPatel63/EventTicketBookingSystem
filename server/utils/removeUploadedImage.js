// server/utils/removeUploadedImage.js
//
// Event ki upload ki hui image ko disk se hata deta hai.

const { unlink } = require('fs/promises');
const path = require('path');
const { uploadDirectory } = require('../config/uploads');

const UPLOAD_URL_PREFIX = '/uploads/';

/**
 * "/uploads/abc.jpg" jaisa URL dekh kar uploads folder se wo file hata deta hai.
 * Galat ya bahari URL par kuch nahi karta, aur file pehle se na ho to bhi theek hai.
 */
async function removeUploadedImage(imageUrl) {
  if (!imageUrl?.startsWith(UPLOAD_URL_PREFIX)) return;

  // Sirf file ka naam lete hain, taki "../" se folder ke bahar ki file delete na ho
  const filename = path.basename(imageUrl);
  if (!filename || filename === '.' || filename === '..') return;

  try {
    await unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

module.exports = { removeUploadedImage };