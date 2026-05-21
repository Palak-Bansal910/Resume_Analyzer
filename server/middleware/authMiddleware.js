// AUTH TEMPORARILY DISABLED:
// The original JWT/Mongo user lookup is commented below for easy restoration.
// Demo mode bypasses token verification and injects one stable mock user so
// protected routes can keep using req.user without auth dependencies.
//
// const jwt = require("jsonwebtoken");
// const mongoose = require("mongoose");
// const { User } = require("../models");

const DEMO_USER_ID = "000000000000000000000001";
const DEMO_USER = {
  _id: DEMO_USER_ID,
  id: DEMO_USER_ID,
  name: "Demo User",
  email: "demo@resume-analyzer.local",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  xp: 0,
  careerLevel: "Beginner",
  badges: []
};

const protect = (req, _res, next) => {
  req.user = DEMO_USER;
  next();
};

module.exports = { protect };

/*
Original auth middleware:

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.id || !mongoose.isValidObjectId(decoded.id)) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const user = await User.findById(decoded.id).select(
      "name email createdAt xp careerLevel badges"
    );

    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (_error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
*/
