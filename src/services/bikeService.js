const httpError = require('../utils/httpError');
const pool = require('../config/db');

// Get all bikes with their station names.
async function getAllBikes() {
    const result = await pool.query(
        `SELECT
            b.bike_id,
            b.bike_code,
            b.status,
            b.lock_state,
            b.battery_minutes,
            b.latitude,
            b.longitude,
            b.last_updated_at,
            b.station_id,
            s.name AS station_name
         FROM bikes b
         LEFT JOIN stations s ON b.station_id = s.station_id
         ORDER BY b.bike_id`
    );

    return result.rows;
}

// Create a new bike in the database.
async function createBike(bikeData) {
    const {
        bikeCode,
        qrCode,
        batteryMinutes,
        latitude,
        longitude,
        stationId,
    } = bikeData;

    try {
        const result = await pool.query(
            `INSERT INTO bikes
                (bike_code, qr_code, status, lock_state,
                 battery_minutes, latitude, longitude, station_id)
             VALUES ($1, $2, 'available', 'LOCKED', $3, $4, $5, $6)
             RETURNING
                bike_id,
                bike_code,
                qr_code,
                status,
                lock_state,
                battery_minutes,
                latitude,
                longitude,
                station_id,
                last_updated_at`,
            [
                bikeCode,
                qrCode,
                batteryMinutes,
                latitude,
                longitude,
                stationId,
            ]
        );

        return result.rows[0];
    } catch (error) {
        if (error.code === '23505') {
            throw httpError(409, 'Bike code or QR code already exists');
        }

        if (error.code === '23503') {
            throw httpError(400, 'Invalid station ID');
        }

        throw error;
    }
}


// Update a bike's status.
async function updateBikeStatus(bikeId, status) {
    const result = await pool.query(
        `UPDATE bikes
         SET status = $1,
             lock_state = 'LOCKED',
             last_updated_at = NOW()
         WHERE bike_id = $2
         RETURNING
             bike_id,
             bike_code,
             status,
             lock_state,
             battery_minutes,
             station_id,
             last_updated_at`,
        [status, bikeId]
    );

    return result.rows[0] || null;
}

// Get the current lock status of a bike.
async function getBikeLockStatus(bikeId) {
    const result = await pool.query(
        `SELECT
            bike_id,
            bike_code,
            lock_state,
            status,
            last_updated_at
         FROM bikes
         WHERE bike_id = $1`,
        [bikeId]
    );

    return result.rows[0] || null;
}

// Update a bike's live GPS location.
async function updateBikeLocation(bikeId, { lat, lng }) {
    if (
        typeof lat !== 'number' ||
        lat < -90 ||
        lat > 90 ||
        typeof lng !== 'number' ||
        lng < -180 ||
        lng > 180
    ) {
        throw httpError(400, 'Invalid latitude or longitude');
    }

    const result = await pool.query(
        `UPDATE bikes
         SET latitude = $2,
             longitude = $3,
             last_updated_at = NOW()
         WHERE bike_id = $1
         RETURNING
             bike_id,
             latitude::float AS latitude,
             longitude::float AS longitude,
             last_updated_at`,
        [bikeId, lat, lng]
    );

    if (result.rows.length === 0) {
        throw httpError(404, 'Bike not found');
    }

    return result.rows[0];
}

// Get a bike's latest GPS location.
async function getBikeLocation(bikeId) {
    const result = await pool.query(
        `SELECT
            bike_id,
            latitude::float AS latitude,
            longitude::float AS longitude,
            last_updated_at
         FROM bikes
         WHERE bike_id = $1`,
        [bikeId]
    );

    return result.rows[0] || null;
}

// Unlock a bike and start a rental in one database transaction.
async function unlockAndStartTrip(bikeId, userId, qrPayload) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Lock the bike row to prevent simultaneous unlock attempts.
        const bikeResult = await client.query(
            `SELECT *
             FROM bikes
             WHERE bike_id = $1
             FOR UPDATE`,
            [bikeId]
        );

        const bike = bikeResult.rows[0];

        if (!bike) {
            throw httpError(404, 'Bike not found');
        }

        // Validate the QR code.
        if (bike.qr_code !== qrPayload) {
            throw httpError(400, 'Invalid or expired QR code');
        }

        // Only available bikes can be unlocked.
        if (bike.status !== 'available') {
            throw httpError(409, `Bike is ${bike.status}`);
        }

        // Check whether the rider already has an active rental.
        const activeUserRental = await client.query(
            `SELECT rental_id
             FROM rentals
             WHERE user_id = $1
               AND end_time IS NULL`,
            [userId]
        );

        if (activeUserRental.rows.length > 0) {
            throw httpError(409, 'You already have an active rental');
        }

        // Check whether the bike already has an active rental.
        const activeBikeRental = await client.query(
            `SELECT rental_id
             FROM rentals
             WHERE bike_id = $1
               AND end_time IS NULL`,
            [bikeId]
        );

        if (activeBikeRental.rows.length > 0) {
            throw httpError(409, 'Bike already has an active rental');
        }

        // Find an active pricing plan.
        const pricingResult = await client.query(
            `SELECT pricing_plan_id
             FROM pricing_plans
             WHERE is_active = TRUE
             ORDER BY pricing_plan_id
             LIMIT 1`
        );

        if (pricingResult.rows.length === 0) {
            throw httpError(500, 'No active pricing plan available');
        }

        const pricingPlanId = pricingResult.rows[0].pricing_plan_id;

        // Update the bike's status and unlock it.
        await client.query(
            `UPDATE bikes
             SET status = 'in_use',
                 lock_state = 'UNLOCKED',
                 station_id = NULL,
                 last_updated_at = NOW()
             WHERE bike_id = $1`,
            [bikeId]
        );

        // Create the rental.
       const rentalResult = await client.query(
    `INSERT INTO rentals
        (user_id, bike_id, pricing_plan_id, start_station_id,
         start_time, unlock_method, unlock_distance_m)
    VALUES ($1, $2, $3, $4, NOW(), 'qr_code', 0)
     RETURNING *`,
    [userId, bikeId, pricingPlanId, bike.station_id]
);

        await client.query('COMMIT');

        return {
            rental: rentalResult.rows[0],
            lock: {
                command: 'UNLOCK',
            },
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

module.exports = {
    getAllBikes,
    createBike,
    updateBikeStatus,
    getBikeLockStatus,
    unlockAndStartTrip,
    updateBikeLocation,
    getBikeLocation,
};
