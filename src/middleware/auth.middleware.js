import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Middleware to protect routes and optionally restrict by user role.
 * @param {string[]} allowedRoles - Array of roles allowed to access the route. If empty or omitted, any authenticated user is allowed.
 */
const protectRoute = (allowedRoles = []) => async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No authentication token, access denied" });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Token is not valid" });
    }

    // If allowedRoles is non-empty, check user's role
    if (allowedRoles.length && !allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: "You do not have permission to access this resource" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);
    return res.status(401).json({ message: "Token is not valid" });
  }
};

export default protectRoute;
