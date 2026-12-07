const pool = require('../config/db');
const httpError = require('../utils/httpError');

// Submit a report for one of the rider's rentals.
async function createReport(userId, reportData) {
    const { rentalId, category, description } = reportData;

    // Verify that the rental belongs to the authenticated rider.
    const rentalResult = await pool.query(
        `SELECT rental_id
         FROM rentals
         WHERE rental_id = $1 AND user_id = $2`,
        [rentalId, userId]
    );

    if (rentalResult.rows.length === 0) {
        throw httpError(404, 'Rental not found');
    }

    const result = await pool.query(
        `INSERT INTO reports (rental_id, category, description)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [rentalId, category, description]
    );

    return result.rows[0];
}

// Retrieve all reports for administrators.
async function getAllReports() {
    const result = await pool.query(
        `SELECT
            r.report_id,
            r.rental_id,
            r.category,
            r.description,
            r.status,
            r.submitted_at,
            r.handled_by,
            u.full_name AS handled_by_name,
            b.bike_code
         FROM reports r
         JOIN rentals rental ON rental.rental_id = r.rental_id
         JOIN bikes b ON b.bike_id = rental.bike_id
         LEFT JOIN users u ON u.user_id = r.handled_by
         ORDER BY r.submitted_at DESC`
    );

    return result.rows;
}

module.exports = {
    createReport,
    getAllReports,
};