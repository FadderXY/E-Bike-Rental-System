
const pool = require('../config/db');
const httpError = require('../utils/httpError');
const {
    calculateDistanceKm,
    calculateSustainability,
} = require('../utils/sustainability');

// Apply the project's 20-second billing rule:
// 7:20 is charged as 7 minutes; 7:21 is charged as 8.
function calculateBillableMinutes(seconds) {
    const fullMinutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return fullMinutes + (remainingSeconds > 20 ? 1 : 0);
}

// End an active rental and return its bike to a station.
async function endRental(rentalId, userId, stationId) {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        // Lock the rental and verify that it belongs to this rider.
        const rentalResult = await client.query(
            `SELECT *
             FROM rentals
             WHERE rental_id = $1 AND user_id = $2
             FOR UPDATE`,
            [rentalId, userId]
        );

        const rental = rentalResult.rows[0];

        if (!rental) {
            throw httpError(404, 'Rental not found');
        }

        if (rental.end_time !== null) {
            throw httpError(409, 'Rental has already ended');
        }

        // Lock the bike so another operation cannot modify it simultaneously.
        const bikeResult = await client.query(
            `SELECT *
             FROM bikes
             WHERE bike_id = $1
             FOR UPDATE`,
            [rental.bike_id]
        );

        const bike = bikeResult.rows[0];

        if (!bike) {
            throw httpError(404, 'Bike not found');
        }

        if (bike.status !== 'in_use') {
            throw httpError(409, 'Bike is not currently in use');
        }

        // Lock the return station and check its capacity.
        const stationResult = await client.query(
            `SELECT station_id, name, latitude, longitude, capacity
             FROM stations
             WHERE station_id = $1
             FOR UPDATE`,
            [stationId]
        );

        const station = stationResult.rows[0];

        if (!station) {
            throw httpError(404, 'Return station not found');
        }

        const occupancyResult = await client.query(
            `SELECT COUNT(*)::int AS occupied_bikes
             FROM bikes
             WHERE station_id = $1`,
            [stationId]
        );

        if (occupancyResult.rows[0].occupied_bikes >= station.capacity) {
            throw httpError(409, 'Return station is full');
        }

        // Get the pricing plan used when the rental started.
        const pricingResult = await client.query(
            `SELECT unlock_fee, per_minute_rate, reduced_per_minute_rate
             FROM pricing_plans
             WHERE pricing_plan_id = $1`,
            [rental.pricing_plan_id]
        );

        const pricing = pricingResult.rows[0];

        if (!pricing) {
            throw httpError(500, 'Rental pricing plan not found');
        }

        // Use the database clock for a consistent end timestamp.
        const timeResult = await client.query(
            'SELECT NOW() AS end_time'
        );

        const endTime = timeResult.rows[0].end_time;
        const startTime = new Date(rental.start_time);

        const totalSeconds = Math.max(
            0,
            Math.floor((new Date(endTime) - startTime) / 1000)
        );

        let normalSeconds = totalSeconds;
        let reducedSeconds = 0;

        // If the battery depleted during the rental, split the billing time.
        if (rental.battery_depleted_at) {
            const depletionTime = new Date(rental.battery_depleted_at);
            const depletionSeconds = Math.floor(
                (depletionTime - startTime) / 1000
            );

            if (depletionSeconds >= 0 && depletionSeconds < totalSeconds) {
                normalSeconds = depletionSeconds;
                reducedSeconds = totalSeconds - depletionSeconds;
            }
        }

        const normalMinutes = calculateBillableMinutes(normalSeconds);
        const reducedMinutes = calculateBillableMinutes(reducedSeconds);

        const totalCost =
            Number(pricing.unlock_fee) +
            normalMinutes * Number(pricing.per_minute_rate) +
            reducedMinutes * Number(pricing.reduced_per_minute_rate);

        // Calculate distance from the bike's latest GPS location to the station.
        const distanceKm = calculateDistanceKm(
            Number(bike.latitude),
            Number(bike.longitude),
            Number(station.latitude),
            Number(station.longitude)
        );

        const sustainability = calculateSustainability(distanceKm);

        // A bike with less than 15 battery minutes must be charged.
        const bikeStatus = Number(bike.battery_minutes) >= 15
            ? 'available'
            : 'charging';

        // Complete the rental.
        const updatedRentalResult = await client.query(
            `UPDATE rentals
             SET end_time = $1,
                 end_station_id = $2,
                 total_cost = $3,
                 distance_km = $4,
                 co2_saved_g = $5,
                 calories_burned = $6
             WHERE rental_id = $7
             RETURNING *`,
            [
                endTime,
                stationId,
                totalCost,
                distanceKm,
                sustainability.co2SavedG,
                sustainability.caloriesBurned,
                rentalId,
            ]
        );

        // Lock the bike and assign it to the return station.
        const updatedBikeResult = await client.query(
            `UPDATE bikes
             SET status = $1,
                 lock_state = 'LOCKED',
                 station_id = $2,
                 latitude = $3,
                 longitude = $4,
                 last_updated_at = $5
             WHERE bike_id = $6
             RETURNING bike_id, bike_code, status, lock_state, station_id`,
            [
                bikeStatus,
                stationId,
                station.latitude,
                station.longitude,
                endTime,
                bike.bike_id,
            ]
        );

        await client.query('COMMIT');
        transactionStarted = false;

        return {
            rental: updatedRentalResult.rows[0],
            bike: updatedBikeResult.rows[0],
        };
    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        throw error;
    } finally {
        client.release();
    }
}


async function getRentalHistory(userId) {
    const result = await pool.query(
        `SELECT
            r.rental_id,
            r.bike_id,
            b.bike_code,
            r.start_station_id,
            start_station.name AS start_station_name,
            r.end_station_id,
            end_station.name AS end_station_name,
            r.start_time,
            r.end_time,
            r.total_cost,
            r.distance_km,
            r.co2_saved_g,
            r.calories_burned
         FROM rentals r
         JOIN bikes b ON b.bike_id = r.bike_id
         JOIN stations start_station
            ON start_station.station_id = r.start_station_id
         LEFT JOIN stations end_station
            ON end_station.station_id = r.end_station_id
         WHERE r.user_id = $1
         ORDER BY r.start_time DESC`,
        [userId]
    );

    return result.rows;
}


module.exports = {
    endRental,
    getRentalHistory,
};