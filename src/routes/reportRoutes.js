const express = require('express');
const reportController = require('../controllers/reportController');

const {
    authenticateToken,
    authorizeRoles,
} = require('../middleware/auth');

const router = express.Router();

// Submit a report (authenticated users).
router.post(
    '/',
    authenticateToken,
    reportController.createReport
);

// View all reports (admins only).
router.get(
    '/',
    authenticateToken,
    authorizeRoles('admin'),
    reportController.getAllReports
);

module.exports = router;