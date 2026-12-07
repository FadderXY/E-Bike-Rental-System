const reportService = require('../services/reportService');
const httpError = require('../utils/httpError');

// Submit a report for one of the rider's rentals.
async function createReport(req, res, next) {
    try {
        const { rentalId, category, description } = req.body || {};

        if (
            rentalId === undefined ||
            category === undefined ||
            description === undefined
        ) {
            return next(httpError(400, 'Rental ID, category, and description are required'));
        }

        if (!Number.isInteger(rentalId) || rentalId <= 0) {
            return next(httpError(400, 'Invalid rental ID'));
        }

        const allowedCategories = [
            'bike_issue',
            'ride_issue',
            'safety',
            'other',
        ];

        if (!allowedCategories.includes(category)) {
            return next(httpError(400, 'Invalid report category'));
        }

        if (
            typeof description !== 'string' ||
            !description.trim()
        ) {
            return next(httpError(400, 'Description must be a non-empty string'));
        }

        const report = await reportService.createReport(
            req.user.id,
            {
                rentalId,
                category,
                description: description.trim(),
            }
        );

        return res.status(201).json({
            success: true,
            message: 'Report submitted successfully',
            data: report,
        });
    } catch (error) {
        next(error);
    }
}

// Retrieve all reports (admins only).
async function getAllReports(req, res, next) {
    try {
        const reports = await reportService.getAllReports();

        return res.status(200).json({
            success: true,
            count: reports.length,
            data: reports,
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createReport,
    getAllReports,
};