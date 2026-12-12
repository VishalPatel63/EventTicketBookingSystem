
const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const { errorHandler } = require('./middleware/errorHandler');
const { uploadDirectory } = require('./config/uploads');
const eventRoute = require('./routes/eventRoute');
const bookingRoute = require('./routes/bookingRoutes');

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  env.clientOrigin,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like Postman/curl), whitelisted origins, or any Vercel deployment
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use('/uploads', express.static(uploadDirectory, { dotfiles: 'deny', maxAge: '1d' }));

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoute);
app.use('/api/bookings', bookingRoute);

app.use(errorHandler); // sabse last me

module.exports = app;
