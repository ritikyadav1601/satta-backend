import jwt from "jsonwebtoken";
import { JWT_SECRET } from '../config/env.js';  // Added `.js` extension

// Changed from `module.exports` to `export default`
export default (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
};

// Add this to your auth routes (authRoutes.js)
