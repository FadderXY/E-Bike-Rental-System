const jwt = require('jsonwebtoken');

// Verify the JWT sent by the client and authenticate the user.
function authenticateToken(req, res, next) {
    const authorizationHeader = req.headers.authorization;
    const bearerToken = authorizationHeader
        && authorizationHeader.match(/^Bearer\s+(.+)$/i);

    if (!bearerToken) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required',
        });
    }

    try {
        const decodedToken = jwt.verify(bearerToken[1], process.env.JWT_SECRET);

        if (!decodedToken.sub || !decodedToken.role) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token',
            });
        }

        req.user = {
            id: decodedToken.sub,
            role: decodedToken.role,
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid token',
        });
    }
}


function authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: insufficient permissions',
            });
        }

        next();
    };
}

module.exports = {
    authenticateToken,
    authorizeRoles,
};