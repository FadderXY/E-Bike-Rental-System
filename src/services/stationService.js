
const pool = require('../config/db');

// Get all stations with their available bike counts.
async function getAllStations() {
    const result = await pool.query(
        `SELECT
            s.station_id,
            s.name,
            s.latitude,
            s.longitude,
            s.capacity,
            s.zone_id,
            COUNT(b.bike_id) FILTER (
                WHERE b.status = 'available'
            )::int AS available_bikes
         FROM stations s
         LEFT JOIN bikes b ON s.station_id = b.station_id
         GROUP BY s.station_id
         ORDER BY s.station_id`
    );

    return result.rows;
}

// Create a new station.
async function createStation(stationData) {
    const {
        name,
        latitude,
        longitude,
        capacity,
        zoneId,
    } = stationData;

    const result = await pool.query(
        `INSERT INTO stations
            (name, latitude, longitude, capacity, zone_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING
            station_id,
            name,
            latitude,
            longitude,
            capacity,
            zone_id`,
        [name, latitude, longitude, capacity, zoneId]
    );

    return result.rows[0];
}
module.exports = {
    getAllStations,
    createStation,
};