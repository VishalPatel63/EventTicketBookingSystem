
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');

const TOKEN_EXPIRY = '7d';
const BEARER_PREFIX = 'Bearer ';

function createToken(user) {
  return jwt.sign({ role: user.role }, env.jwtSecret, {
    subject: String(user.id),
    expiresIn: TOKEN_EXPIRY,
  });
}


async function authenticate(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith(BEARER_PREFIX)) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  let userId;
  try {
    const payload = jwt.verify(authorization.slice(BEARER_PREFIX.length), env.jwtSecret);
    userId = payload.sub;
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  if (typeof userId !== 'string') {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  const user = await User.findById(userId).select('name email role').lean();

  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  req.user = {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return next();
}


function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  return next();
}

module.exports = { createToken, authenticate, adminOnly };