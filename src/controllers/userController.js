
const userService = require('../services/userService');
const httpError = require('../utils/httpError');

// Get the currently authenticated user's profile.
async function getMyProfile(req, res, next) {
    try {
        const userId = req.user.id;

        const user = await userService.getUserById(userId);

        if (!user) {
            return next(httpError(404, 'User not found'));
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
}

async function updateMyProfile(req, res, next) {
    try {
        const { fullName, phone } = req.body || {};

        if (fullName === undefined && phone === undefined) {
            return next(httpError(400, 'Provide at least one field to update'));
        }

        if (fullName !== undefined &&
            (typeof fullName !== 'string' || !fullName.trim())) {
            return next(httpError(400, 'Full name must be a non-empty string'));
        }

        if (phone !== undefined &&
            phone !== null &&
            typeof phone !== 'string') {
            return next(httpError(400, 'Phone must be a string or null'));
        }

        const user = await userService.updateUserProfile(
            req.user.id,
            {
                fullName: fullName === undefined ? undefined : fullName.trim(),
                phone,
            }
        );

        if (!user) {
            return next(httpError(404, 'User not found'));
        }

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: user,
        });
    } catch (error) {
        next(error);
    }
}


async function getMyStats(req, res, next) {
    try {
        const stats = await userService.getUserStats(req.user.id);

        return res.status(200).json({
            success: true,
            data: stats,
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getMyProfile,
    updateMyProfile,
    getMyStats,
};
