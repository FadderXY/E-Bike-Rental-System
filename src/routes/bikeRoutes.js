const { authenticateDevice } = require('../middleware/deviceAuth');
const express = require('express');
const bikeController = require('../controllers/bikeController');
const {
    authenticateToken,
    authorizeRoles,
} = require('../middleware/auth');

const router = express.Router();

// Get all bikes (authenticated users only).
router.get('/', authenticateToken, bikeController.getAllBikes);

// Create a new bike (admins only).
router.post(
    '/',
    authenticateToken,
    authorizeRoles('admin'),
    bikeController.createBike
);

// Update a bike's status (admins only).
router.patch(
    '/:id/status',
    authenticateToken,
    authorizeRoles('admin'),
    bikeController.updateBikeStatus
);

// Get a bike's lock status (IoT devices only).
router.get(
    '/:id/lock-status',
    authenticateDevice,
    bikeController.getBikeLockStatus
);

// Unlock a bike and start a rental (riders only).
router.post(
    '/:id/unlock',
    authenticateToken,
    authorizeRoles('rider'),
    bikeController.unlockBike
);

// Receive GPS location from the bike device.
router.post(
    '/:id/location',
    authenticateDevice,
    bikeController.updateBikeLocation
);

// Retrieve a bike's GPS location (authenticated users).
router.get(
    '/:id/location',
    authenticateToken,
    bikeController.getBikeLocation
);
module.exports = router;
