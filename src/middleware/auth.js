import jwt from "jsonwebtoken";

/**
 * JWT Authentication Middleware
 * Validates JWT tokens and attaches user_id to req.user
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5
 */
function authenticateToken(req, res, next) {
  // Extract token from Authorization header
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Format: "Bearer TOKEN"

  // Handle missing token (Requirement 3.1)
  if (!token) {
    return res.status(401).json({
      success: false,
      error: "AUTHENTICATION_ERROR",
      message: "Access token is required",
    });
  }

  // Verify JWT token
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    // Handle invalid token (Requirement 3.2)
    if (err && err.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        error: "AUTHENTICATION_ERROR",
        message: "Invalid token",
      });
    }

    // Handle expired token (Requirement 3.3)
    if (err && err.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        error: "AUTHENTICATION_ERROR",
        message: "Token has expired",
      });
    }

    // Handle any other verification errors
    if (err) {
      return res.status(401).json({
        success: false,
        error: "AUTHENTICATION_ERROR",
        message: "Token verification failed",
      });
    }

    // Attach user_id to req.user object (Requirement 3.4)
    // Support both 'user_id' and 'sub' (standard JWT claim) for compatibility
    req.user = {
      id: decoded.user_id || decoded.sub,
    };

    // Allow request to proceed (Requirement 3.5)
    next();
  });
}

export { authenticateToken };
