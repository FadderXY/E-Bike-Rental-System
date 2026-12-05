
const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const httpError = require('../utils/httpError');

async function registerUser(userData) {
    const {
        fullName,
        email,
        password,
        dateOfBirth,
        deviceSerial,
        phone,
    } = userData;

    // Check whether the email is already registered
    const existingUser = await pool.query(
        'SELECT user_id FROM users WHERE email = $1',
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw httpError(409, 'Email is already registered');
    }

    // Hash the password before storing it
    const passwordHash = await bcrypt.hash(password, 12);

    // Always register new users as riders
    const result = await pool.query(
        `INSERT INTO users
            (full_name, email, password_hash, date_of_birth,
             device_serial, phone, role)
         VALUES ($1, $2, $3, $4, $5, $6, 'rider')
         RETURNING user_id, full_name, email, role, phone`,
        [
            fullName,
            email,
            passwordHash,
            dateOfBirth,
            deviceSerial,
            phone || null,
        ]
    );

    return result.rows[0];
}

async function loginUser(email, password) {
    const result = await pool.query(
        `SELECT user_id, full_name, email, password_hash, role
         FROM users
         WHERE email = $1`,
        [email]
    );

    if (result.rows.length === 0) {
        throw httpError(401, 'Invalid email or password');
    }

    const user = result.rows[0];

    const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatches) {
        throw httpError(401, 'Invalid email or password');
    }

    const token = jwt.sign(
        {
            sub: user.user_id,
            role: user.role,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '7d',
        }
    );

    return {
        token,
        user: {
            id: user.user_id,
            fullName: user.full_name,
            email: user.email,
            role: user.role,
        },
    };
}

module.exports = {
    registerUser,
    loginUser,
};
