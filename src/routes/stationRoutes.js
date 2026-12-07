
const express = require('express');
const stationController = require('../controllers/stationController');
const {
    authenticateToken,
    authorizeRoles,
} = require('../middleware/auth');

const router = express.Router();

// Get all stations (authenticated users only).
router.get('/', authenticateToken, stationController.getAllStations);
// Create a new station (admins only).
router.post(
    '/',
    authenticateToken,
    authorizeRoles('admin'),
    stationController.createStation
);
module.exports = router;
