
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authenticateToken = require('./middleware/auth');

const {
    notFoundHandler,
    errorHandler,
} = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Smart Bike Rental API is running.',
    });
});

app.use('/api/auth', authRoutes);

// Temporary authentication test route
app.get('/api/test-auth', authenticateToken, (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Authentication successful',
        user: req.user,
    });
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
