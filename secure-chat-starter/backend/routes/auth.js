const express = require("express");
const router = express.Router();
const dummyData = require("../data/dummyData");
const { checkPasswordStrength } = require("../utils/passwordStrength");

router.post("/signup", (req, res) => {
  const username = req.body.username ? req.body.username.trim() : "";
  const password = req.body.password || "";

  if (username === "" || password === "") {
    return res.status(400).json({ error: "Username and password are required" });
  }

  if (username.length < 3 || username.length > 20) {
    return res.status(400).json({ error: "Username must be between 3 and 20 characters" });
  }

  const existingUser = dummyData.users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
  if (existingUser) {
    return res.status(409).json({ error: "Username is already taken" });
  }

  const result = checkPasswordStrength(password);
  if (result.strength === "weak") {
    return res.status(400).json({ error: "Password is too weak: " + result.feedback.join(", ") });
  }

  const newUser = {
    id: dummyData.users.length + 1,
    username: username,
    password: password,
    role: "user"
  };
  dummyData.users.push(newUser);

  return res.status(201).json({
    message: "Account created successfully",
    username: newUser.username
  });
});

router.post("/login", (req, res) => {
  const username = req.body.username ? req.body.username.trim() : "";
  const password = req.body.password || "";

  if (username === "" || password === "") {
    return res.status(400).json({ error: "Username and password are required" });
  }

  const user = dummyData.users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid username or password" });
  }

  return res.status(200).json({
    message: "Login successful",
    username: user.username
  });
});

module.exports = router;