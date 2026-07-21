const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("./authMiddleware");

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {
      req.user = null;
    }
  }

  next();
}

module.exports = { optionalAuth };
