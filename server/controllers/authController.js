// server/controllers/authController.js

const { registerUser, authenticateUser } = require('../services/authService');
const { createToken } = require('../middleware/authenticate');
const HttpError = require('../utils/httpError');

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name?.trim() || !email || !isEmail(email) || !password || password.length < 8) {
    throw new HttpError(400, 'Name, valid email, and password of at least 8 characters are required');
  }

  const user = await registerUser(name, email, password);
  return res.status(201).json({ token: createToken(user), user });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new HttpError(400, 'Email and password are required');
  }

  const user = await authenticateUser(email, password);
  return res.status(200).json({ token: createToken(user), user });
};