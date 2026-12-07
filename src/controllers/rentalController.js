
const rentalService = require('../services/rentalService');
const httpError = require('../utils/httpError');

// End the authenticated user's rental and return the bike to a station.
async function endRental(req, res, next) {
    try {
        const rentalId = Number(req.params.id);
        const { stationId } = req.body || {};

        if (!Number.isInteger(rentalId) || rentalId <= 0) {
            return next(httpError(400, 'Invalid rental ID'));
        }

        if (!Number.isInteger(stationId) || stationId <= 0) {
            return next(httpError(400, 'A valid return station ID is required'));
        }

        const result = await rentalService.endRental(
            rentalId,
            req.user.id,
            stationId
        );

        return res.status(200).json({
            success: true,
            message: 'Rental ended successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
}


async function getRentalHistory(req, res, next) {
    try {
        const rentals = await rentalService.getRentalHistory(req.user.id);

        return res.status(200).json({
            success: true,
            count: rentals.length,
            data: rentals,
        });
    } catch (error) {
        next(error);
    }
}


module.exports = {
    endRental,
    getRentalHistory,
};
