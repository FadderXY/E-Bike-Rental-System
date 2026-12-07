const httpError = require('../utils/httpError');
const bikeService = require('../services/bikeService');

// Get all bikes.
async function getAllBikes(req, res, next) {
    try {
        const bikes = await bikeService.getAllBikes();

        return res.status(200).json({
            success: true,
            count: bikes.length,
            data: bikes,
        });
    } catch (error) {
        next(error);
    }
}

// Create a new bike.
async function createBike(req, res, next) {
    try {
        const {
            bikeCode,
            qrCode,
            batteryMinutes,
            latitude,
            longitude,
            stationId,
        } = req.body || {};

        if (
            !bikeCode ||
            !qrCode ||
            batteryMinutes === undefined ||
            latitude === undefined ||
            longitude === undefined ||
            stationId === undefined
        ) {
            return next(httpError(400, 'Missing required bike fields'));
        }

        if (
            typeof bikeCode !== 'string' ||
            typeof qrCode !== 'string' ||
            !bikeCode.trim() ||
            !qrCode.trim()
        ) {
            return next(httpError(400, 'Bike code and QR code must be non-empty strings'));
        }

        if (
            !Number.isInteger(batteryMinutes) ||
            batteryMinutes < 15
        ) {
            return next(httpError(400, 'Battery minutes must be an integer of at least 15'));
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

        if (!Number.isInteger(stationId) || stationId <= 0) {
            return next(httpError(400, 'Station ID must be a positive integer'));
        }

        const bike = await bikeService.createBike({
            bikeCode: bikeCode.trim(),
            qrCode: qrCode.trim(),
            batteryMinutes,
            latitude,
            longitude,
            stationId,
        });

        return res.status(201).json({
            success: true,
            message: 'Bike created successfully',
            data: bike,
        });
    } catch (error) {
        next(error);
    }
}


// Update a bike's status (admins only).
async function updateBikeStatus(req, res, next) {
    try {
        const bikeId = Number(req.params.id);
        const { status } = req.body || {};

        if (!Number.isInteger(bikeId) || bikeId <= 0) {
            return next(httpError(400, 'Invalid bike ID'));
        }

        const allowedStatuses = ['available', 'charging', 'unavailable'];

        if (!allowedStatuses.includes(status)) {
            return next(httpError(
                400,
                'Status must be available, charging, or unavailable'
            ));
        }

        const bike = await bikeService.updateBikeStatus(bikeId, status);

        if (!bike) {
            return next(httpError(404, 'Bike not found'));
        }

        return res.status(200).json({
            success: true,
            message: 'Bike status updated successfully',
            data: bike,
        });
    } catch (error) {
        next(error);
    }
}

// Get the current lock status of a bike (devices only).
async function getBikeLockStatus(req, res, next) {
    try {
        const bikeId = Number(req.params.id);

        if (!Number.isInteger(bikeId) || bikeId <= 0) {
            return next(httpError(400, 'Invalid bike ID'));
        }

        const bike = await bikeService.getBikeLockStatus(bikeId);

        if (!bike) {
            return next(httpError(404, 'Bike not found'));
        }

        return res.status(200).json({
            success: true,
            data: bike,
        });
    } catch (error) {
        next(error);
    }
}

// Get a bike's latest GPS location.
async function getBikeLocation(req, res, next) {
    try {
        const bikeId = Number(req.params.id);

        if (!Number.isInteger(bikeId) || bikeId <= 0) {
            return next(httpError(400, 'Invalid bike ID'));
        }

        const location = await bikeService.getBikeLocation(bikeId);

        if (!location) {
            return next(httpError(404, 'Bike not found'));
        }

        return res.status(200).json({
            success: true,
            data: location,
        });
    } catch (error) {
        next(error);
    }
}

// Receive and save a bike's GPS location (devices only).
async function updateBikeLocation(req, res, next) {
    try {
        const bikeId = Number(req.params.id);
        const { lat, lng } = req.body || {};

        if (!Number.isInteger(bikeId) || bikeId <= 0) {
            return next(httpError(400, 'Invalid bike ID'));
        }

        if (lat === undefined || lng === undefined) {
            return next(httpError(400, 'Latitude and longitude are required'));
        }

        const location = await bikeService.updateBikeLocation(
            bikeId,
            { lat, lng }
        );

        return res.status(200).json({
            success: true,
            message: 'Bike location updated successfully',
            data: location,
        });
    } catch (error) {
        next(error);
    }
}

// Unlock a bike and start a rental (riders only).
async function unlockBike(req, res, next) {
    try {
        const bikeId = Number(req.params.id);
        const { qrPayload } = req.body || {};

        if (!Number.isInteger(bikeId) || bikeId <= 0) {
            return next(httpError(400, 'Invalid bike ID'));
        }

        if (typeof qrPayload !== 'string' || !qrPayload.trim()) {
            return next(httpError(400, 'QR payload is required'));
        }

        const result = await bikeService.unlockAndStartTrip(
            bikeId,
            req.user.id,
            qrPayload.trim()
        );

        return res.status(201).json({
            success: true,
            message: 'Bike unlocked and rental started successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllBikes,
    createBike,
    updateBikeStatus,
    getBikeLockStatus,
    unlockBike,
    updateBikeLocation,
    getBikeLocation,    
};