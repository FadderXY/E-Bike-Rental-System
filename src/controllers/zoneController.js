
const zoneService = require('../services/zoneService');

// Get all zones.
async function getAllZones(req, res, next) {
    try {
        const zones = await zoneService.getAllZones();

        return res.status(200).json({
            success: true,
            count: zones.length,
            data: zones,
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllZones,
};
