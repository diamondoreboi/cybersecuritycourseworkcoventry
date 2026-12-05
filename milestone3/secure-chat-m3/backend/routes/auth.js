const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

const userModel = require("../models/userModel");
const chatSessionModel = require("../models/chatSessionModel");
const { requireLogin } = require("../middleware/auth");
const { checkPasswordStrength } = require("../utils/passwordStrength");

const BCRYPT_COST = 12;

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

router.post("/password-strength", (req, res) => {
  const { password } = req.body || {};
  const result = checkPasswordStrength(typeof password === "string" ? password : "");
  res.status(200).json(result);
});

router.post("/signup", wrap(async (req, res) => {
  const { username, password } = req.body || {};

  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "username and password are required" });
  }

  const cleanUsername = username.trim();
  if (cleanUsername.length < 3 || cleanUsername.length > 30) {
    return res.status(400).json({ error: "username must be 3 to 30 characters" });
  }
  if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) {
    return res.status(400).json({ error: "username can only contain letters, numbers, and underscores" });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ error: "password must be at most 72 bytes" });
  }

  const strength = checkPasswordStrength(password);
  if (strength.strength === "weak") {
    return res.status(400).json({
      error: "Password is too weak: " + strength.feedback.join(", ")
    });
  }

  const existing = await userModel.findUserByUsername(cleanUsername);
  if (existing) {
    return res.status(409).json({ error: "username is already taken" });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  let user;
  try {
    user = await userModel.createUser(cleanUsername, passwordHash);
  } catch (err) {
    if (err.code === "23505" && err.constraint === "users_username_key") {
      return res.status(409).json({ error: "username is already taken" });
    }
    throw err;
  }

  res.status(201).json({
    id: user.id,
    username: user.username,
    role: user.role
  });
}));

router.post("/login", wrap(async (req, res, next) => {
  const { username, password } = req.body || {};

  if (typeof username !== "string" || typeof password !== "string" || username.trim() === "" || password === "") {
    return res.status(400).json({ error: "username and password are required" });
  }

  const user = await userModel.findUserByUsername(username.trim());
  const ok = user && await bcrypt.compare(password, user.passwordHash);

  if (!ok) {
    return res.status(401).json({ error: "invalid username or password" });
  }

  req.session.regenerate((err) => {
    if (err) return next(err);
    const { id, username: uname, role } = user;
    req.session.user = { id, username: uname, role };
    res.status(200).json({ id, username: uname, role });
  });
}));

router.post("/logout", requireLogin, wrap(async (req, res, next) => {
  if (req.session.chatSessionId) {
    await chatSessionModel.endChatSession(req.session.chatSessionId);
  }
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("sid");
    res.status(200).json({ message: "logged out" });
  });
}));

router.get("/me", requireLogin, wrap(async (req, res) => {
  const user = req.session.user;
  const permissions = await userModel.getUserPermissions(user.id);
  res.status(200).json({ ...user, permissions });
}));

module.exports = router;