// Authenticate IoT devices using the shared device key.
function authenticateDevice(req, res, next) {
    const deviceKey = req.headers['x-device-key'];

    if (!deviceKey || deviceKey !== process.env.DEVICE_KEY) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or missing device key',
        });
    }

    next();
}

module.exports = {
    authenticateDevice,
};