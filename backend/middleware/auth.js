const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.header('Authorization');

        if (!authHeader) {
            return res.status(401).json({ message: 'No token, authorization denied' });
        }

        // Remove 'Bearer ' prefix if present
        const token = authHeader.startsWith('Bearer ')
            ? authHeader.slice(7, authHeader.length)
            : authHeader;

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check if token has expired
        if (decoded.exp && Date.now() >= decoded.exp * 1000) {
            return res.status(401).json({ message: 'Token has expired' });
        }

        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token has expired' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid token' });
        }
        res.status(401).json({ message: 'Token is not valid' });
    }
};

module.exports = auth;
