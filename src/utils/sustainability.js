
// Sustainability estimates used when a rental is completed.

// These are configurable implementation assumptions, not values
// specified by the project requirements.
const CO2_SAVED_PER_KM = 120; // grams
const CALORIES_BURNED_PER_KM = 25; // kcal

// Calculate the distance between two GPS coordinates using Haversine.
function calculateDistanceKm(startLat, startLng, endLat, endLng) {
    const earthRadiusKm = 6371;
    const toRadians = (degrees) => degrees * Math.PI / 180;

    const latitudeDifference = toRadians(endLat - startLat);
    const longitudeDifference = toRadians(endLng - startLng);

    const a =
        Math.sin(latitudeDifference / 2) ** 2 +
        Math.cos(toRadians(startLat)) *
        Math.cos(toRadians(endLat)) *
        Math.sin(longitudeDifference / 2) ** 2;

    const centralAngle = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Number((earthRadiusKm * centralAngle).toFixed(3));
}

// Estimate CO2 savings and calories based on trip distance.
function calculateSustainability(distanceKm) {
    return {
        co2SavedG: Number((distanceKm * CO2_SAVED_PER_KM).toFixed(2)),
        caloriesBurned: Number(
            (distanceKm * CALORIES_BURNED_PER_KM).toFixed(2)
        ),
    };
}

module.exports = {
    calculateDistanceKm,
    calculateSustainability,
};
