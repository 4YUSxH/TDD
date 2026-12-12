import jwt from "jsonwebtoken";
import config from "../config/config.js";
import userModel from "../models/user.model.js";

export const identifyUser = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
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

const identifyRole = (role) => async (req, res, next) => {
  if (!req.user?.id) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const user = await userModel.findById(req.user.id).select("role");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role !== role) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    req.user.role = user.role;
    return next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error verifying user role",
      error: error.message,
    });
  }
};

export const isUser = identifyRole("user");
export const isAdmin = identifyRole("admin");
