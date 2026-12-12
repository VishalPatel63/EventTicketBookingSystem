

const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const { errorHandler } = require('./middleware/errorHandler');
const { uploadDirectory }  = require('./config/uploads');
const app = express();
const eventRoute = require("./routes/eventRoute");
const bookingRoute = require("./routes/bookingRoutes");
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json());
app.use('/uploads', express.static(uploadDirectory, { dotfiles: 'deny', maxAge: '1d' }));
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoute);
app.use('/api/bookings', bookingRoute);
app.use(errorHandler); // sabse last me
module.exports = app;