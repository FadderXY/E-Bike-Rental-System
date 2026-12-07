const httpError = require('../utils/httpError');
const stationService = require('../services/stationService');

// Get all stations and their available bike counts.
async function getAllStations(req, res, next) {
    try {
        const stations = await stationService.getAllStations();

        return res.status(200).json({
            success: true,
            count: stations.length,
            data: stations,
        });
    } catch (error) {
        next(error);
    }
}



// Create a new station (admins only).
async function createStation(req, res, next) {
    try {
        const {
            name,
            latitude,
            longitude,
            capacity,
            zoneId,
        } = req.body || {};

        if (
            !name ||
            latitude === undefined ||
            longitude === undefined ||
            capacity === undefined ||
            zoneId === undefined
        ) {
            return next(httpError(400, 'Missing required station fields'));
        }

        if (typeof name !== 'string' || !name.trim()) {
            return next(httpError(400, 'Station name must be a non-empty string'));
        }

        if (
            typeof latitude !== 'number' ||
            latitude < -90 ||
            latitude > 90 ||
            typeof longitude !== 'number' ||
            longitude < -180 ||
            longitude > 180
        ) {
            return next(httpError(400, 'Invalid latitude or longitude'));
        }

        if (!Number.isInteger(capacity) || capacity <= 0) {
            return next(httpError(400, 'Capacity must be a positive integer'));
        }

        if (!Number.isInteger(zoneId) || zoneId <= 0) {
            return next(httpError(400, 'Zone ID must be a positive integer'));
        }

        const station = await stationService.createStation({
            name: name.trim(),
            latitude,
            longitude,
            capacity,
            zoneId,
        });

        return res.status(201).json({
            success: true,
            message: 'Station created successfully',
            data: station,
        });
    } catch (error) {
        if (error.code === '23503') {
            return next(httpError(400, 'Invalid zone ID'));
        }
        next(error);
    }
}
module.exports = {
    getAllStations,
    createStation,
};
