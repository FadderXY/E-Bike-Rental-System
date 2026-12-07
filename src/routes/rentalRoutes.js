
const express = require('express');
const rentalController = require('../controllers/rentalController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// End a rental (authenticated users).
router.post('/:id/end', authenticateToken, rentalController.endRental);
router.get('/history', authenticateToken, rentalController.getRentalHistory);

module.exports = router;
