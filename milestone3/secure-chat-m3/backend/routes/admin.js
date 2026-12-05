const express = require("express");
const router = express.Router();

const { requireLogin, requirePermission } = require("../middleware/auth");
const userModel = require("../models/userModel");

const ROLES = ["user", "moderator", "admin"];

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

router.use(requireLogin, requirePermission("manage_users"));

router.get("/users", wrap(async (req, res) => {
  const users = await userModel.listUsers();
  res.status(200).json({ users });
}));

router.patch("/users/:id/role", wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "invalid user id" });
  }

  const { role } = req.body || {};
  if (!ROLES.includes(role)) {
    return res.status(400).json({ error: "invalid role" });
  }

  if (req.session.user.id === id) {
    return res.status(400).json({ error: "you cannot change your own role" });
  }

  const user = await userModel.updateUserRole(id, role);
  if (!user) {
    return res.status(404).json({ error: "user not found" });
  }

  res.status(200).json({ user });
}));

module.exports = router;