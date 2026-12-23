
const express = require('express');
const zoneController = require('../controllers/zoneController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all zones (authenticated users only).
router.get('/', authenticateToken, zoneController.getAllZones);

module.exports = router;
