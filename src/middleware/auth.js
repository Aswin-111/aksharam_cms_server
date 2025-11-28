// src/middleware/auth.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function authMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        // ----- Check missing token -----
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                code: "AUTH_TOKEN_MISSING",
                message: "Authorization token missing."
            });
        }

        const token = authHeader.split(" ")[1];
        const jwtSecret = process.env.JWT_SECRET;

        // ----- Validate token -----
        let decoded;
        try {
            decoded = jwt.verify(token, jwtSecret);
        } catch (err) {
            return res.status(401).json({
                success: false,
                code: "AUTH_TOKEN_INVALID",
                message: "Invalid or expired token."
            });
        }

        // ----- Check if user exists -----
        const user = await User.findById(decoded.userId).select("-password");
        if (!user) {
            return res.status(401).json({
                success: false,
                code: "AUTH_USER_NOT_FOUND",
                message: "User no longer exists."
            });
        }

        req.user = user; // attach user to request object
        next();
    } catch (err) {
        console.error("Auth middleware error:", err);
        return res.status(500).json({
            success: false,
            code: "AUTH_SERVER_ERROR",
            message: "Internal authentication error."
        });
    }
}
