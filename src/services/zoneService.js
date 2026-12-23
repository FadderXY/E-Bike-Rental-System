
const pool = require('../config/db');

// Get all zones.
async function getAllZones() {
    const result = await pool.query(
        `SELECT
            zone_id,
            name,
            zone_type,
            center_latitude,
            center_longitude,
            radius_m
         FROM zones
         ORDER BY zone_id`
    );

    return result.rows;
}

module.exports = {
    getAllZones,
};
