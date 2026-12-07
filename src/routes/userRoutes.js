
const express = require('express');
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get the authenticated user's profile.
router.get('/me', authenticateToken, userController.getMyProfile);
router.patch('/me', authenticateToken, userController.updateMyProfile);
router.get('/me/stats', authenticateToken, userController.getMyStats);
module.exports = router;
