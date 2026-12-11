// server/config/uploads.js
// Upload ki hui images kahan save hongi, aur folder na ho to bana deta hai.

const fs = require('fs');
const path = require('path');

const uploadDirectory = path.join(__dirname, '..', 'uploads');

fs.mkdirSync(uploadDirectory, { recursive: true });

module.exports = { uploadDirectory };