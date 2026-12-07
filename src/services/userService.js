
const pool = require('../config/db');

// Get a user's profile using their database ID.
async function getUserById(userId) {
    const result = await pool.query(
        `SELECT
            user_id,
            full_name,
            email,
            date_of_birth,
            phone,
            role,
            created_at
         FROM users
         WHERE user_id = $1`,
        [userId]
    );

    return result.rows[0] || null;
}

async function updateUserProfile(userId, profileData) {
    const { fullName, phone } = profileData;

    const result = await pool.query(
        `UPDATE users
         SET full_name = COALESCE($1, full_name),
             phone = COALESCE($2, phone)
         WHERE user_id = $3
         RETURNING
             user_id,
             full_name,
             email,
             date_of_birth,
             phone,
             role,
             created_at`,
        [
            fullName ?? null,
            phone ?? null,
            userId,
        ]
    );

    return result.rows[0] || null;
}


async function getUserStats(userId) {
    const result = await pool.query(
        `SELECT
            COALESCE(SUM(distance_km), 0)::float AS total_distance_km,
            COALESCE(SUM(co2_saved_g), 0)::float AS total_co2_saved_g,
            COALESCE(SUM(calories_burned), 0)::float AS total_calories_burned
         FROM rentals
         WHERE user_id = $1`,
        [userId]
    );

    return result.rows[0];
}

module.exports = {
    getUserById,
    updateUserProfile,
    getUserStats,
};
