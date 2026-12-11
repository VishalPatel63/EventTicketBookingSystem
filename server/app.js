

const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const { errorHandler } = require('./middleware/errorHandler');
const app = express();

app.use(cors({ origin: env.clientOrigin }));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(errorHandler); // sabse last me

module.exports = app;