const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

// Logout (invalidate token on client-side)
router.post("/logout", (req, res) => {
  res.clearCookie("token"); // If using cookies
  return res.status(200).json({ message: "Logged out successfully" });
});

module.exports = router;
