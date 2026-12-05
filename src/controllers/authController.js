const authService = require('../services/authService');
const httpError = require('../utils/httpError');

// Handle user registration requests
async function register(req, res, next) {
    try {
        const {
            fullName,
            email,
            password,
            dateOfBirth,
            deviceSerial,
            phone,
        } = req.body || {};

        if (!fullName || !email || !password || !dateOfBirth || !deviceSerial) {
            return next(httpError(400, 'Missing required fields'));
        }

        const user = await authService.registerUser({
            fullName,
            email,
            password,
            dateOfBirth,
            deviceSerial,
            phone,
        });

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: user,
        });
    } catch (error) {
        next(error);
    }
}

// Handle user login requests
async function login(req, res, next) {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return next(httpError(400, 'Email and password are required'));
        }

        const result = await authService.loginUser(email, password);

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    register,
    login,
};