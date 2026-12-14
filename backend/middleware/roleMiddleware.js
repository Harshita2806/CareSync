// Role-Based Access Control Middleware (Syllabus Topic 4: Role-Based Access)
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User role '${req.user ? req.user.role : 'anonymous'}' is not authorized to access this resource. Required: [${roles.join(', ')}]`
      });
    }
    next();
  };
};

module.exports = { authorizeRoles };
