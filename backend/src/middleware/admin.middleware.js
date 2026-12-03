const { AppError } = require("./error.middleware");

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return next(new AppError("Admin access required", 403, "FORBIDDEN"));
  }
  next();
};

module.exports = requireAdmin;