const userModel = require("../models/userModel");

function requireLogin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: "please log in first" });
  }
  next();
}

function hasPermission(userPermissions, required) {
  if (!Array.isArray(userPermissions)) {
    return false;
  }
  return userPermissions.includes(required);
}

function requirePermission(permission) {
  return async (req, res, next) => {
    try {
      const permissions = await userModel.getUserPermissions(req.session.user.id);
      if (!hasPermission(permissions, permission)) {
        return res.status(403).json({ error: "you do not have permission to do this" });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { requireLogin, hasPermission, requirePermission };