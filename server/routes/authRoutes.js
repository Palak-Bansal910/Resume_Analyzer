const express = require("express");
const {
  login,
  loginValidators,
  signup,
  signupValidators
} = require("../controllers/authController");

const router = express.Router();

router.post("/signup", signupValidators, signup);
router.post("/login", loginValidators, login);

module.exports = router;
