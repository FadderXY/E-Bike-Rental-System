const express = require('express');
const adminController = require('../controllers/adminController');

const {
    authenticateToken,
    authorizeRoles,
} = require('../middleware/auth');

const router = express.Router();

// Get fleet statistics (admins only).
router.get(
    '/stats',
    authenticateToken,
    authorizeRoles('admin'),
    adminController.getAdminStats
);

module.exports = router;