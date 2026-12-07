const pool = require('../config/db');

// Get fleet and system statistics for administrators.
async function getAdminStats() {
    const result = await pool.query(`
        SELECT
            (SELECT COUNT(*) FROM bikes)::int AS total_bikes,

            (SELECT COUNT(*)
             FROM bikes
             WHERE status = 'available')::int AS available_bikes,

            (SELECT COUNT(*)
             FROM bikes
             WHERE status = 'in_use')::int AS bikes_in_use,

            (SELECT COUNT(*)
             FROM bikes
             WHERE status = 'charging')::int AS bikes_charging,

            (SELECT COUNT(*)
             FROM bikes
             WHERE status = 'unavailable')::int AS unavailable_bikes,

            (SELECT COUNT(*) FROM stations)::int AS total_stations,

            (SELECT COUNT(*)
             FROM rentals
             WHERE end_time IS NULL)::int AS active_rentals,

            (SELECT COUNT(*) FROM rentals)::int AS total_rentals,

            (SELECT COUNT(*) FROM reports)::int AS total_reports,

            (SELECT COUNT(*)
             FROM reports
             WHERE status = 'submitted')::int AS submitted_reports,

            (SELECT COUNT(*)
             FROM reports
             WHERE status = 'in_review')::int AS reports_in_review,

            (SELECT COUNT(*)
             FROM reports
             WHERE status = 'resolved')::int AS resolved_reports
    `);

    return result.rows[0];
}

module.exports = {
    getAdminStats,
};