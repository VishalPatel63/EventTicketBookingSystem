// Aisa error jisme HTTP status code bhi hota hai (jaise 400, 401, 409).

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = HttpError;
module.exports.HttpError = HttpError; // dono import style chalein