import jwt from "jsonwebtoken";
import config from "../config/config.js";

export const identifyUser = async (req, res, next) => {
    const token = req.cookies.token
    if(!token) {
        return res.status(401).json({
            success: false,
            message: "No token provided, authorization denied",
        });
    }

    try {
        const decoded = jwt.verify(token, config.jwtSecret);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid token, authorization denied",
        });
    }
};