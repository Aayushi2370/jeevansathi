const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "jeevansathi_secret";

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token =
    authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.cookies?.userToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}

function verifyMember(req, res, next) {
  verifyToken(req, res, () => {
    if (req.user.role !== "member") {
      return res.status(403).json({
        success: false,
        message: "Members only",
      });
    }
    next();
  });
}

function verifyAdmin(req, res, next) {
  verifyToken(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }
    next();
  });
}

module.exports = { verifyToken, verifyMember, verifyAdmin, JWT_SECRET };
