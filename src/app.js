
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const {
    notFoundHandler,
    errorHandler,
} = require('./middleware/errorHandler');

const zoneRoutes = require('./routes/zoneRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const stationRoutes = require('./routes/stationRoutes');
const bikeRoutes = require('./routes/bikeRoutes');
const rentalRoutes = require('./routes/rentalRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// API routes
app.use('/api/zones', zoneRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stations', stationRoutes);
app.use('/api/bikes', bikeRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
