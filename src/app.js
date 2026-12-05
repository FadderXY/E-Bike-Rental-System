const {
    notFoundHandler,
    errorHandler,
} = require('./middleware/errorHandler');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();

// Security middleware
app.use(helmet());

// Allow cross-origin requests
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// Basic API health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Smart Bike Rental API is running.',
    });
});
app.use(notFoundHandler);
app.use(errorHandler);
module.exports = app;