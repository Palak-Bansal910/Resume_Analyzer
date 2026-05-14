const bcrypt = require("bcrypt");
const { body } = require("express-validator");
const { prisma } = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const signToken = require("../utils/token");
const validate = require("../utils/validation");
const { applyXp } = require("../utils/gamification");
const { serializeUser } = require("../utils/serializers");

const signupValidators = [
  body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name is required"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  validate
];

const loginValidators = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  validate
];

const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return res.status(409).json({ message: "An account already exists for this email" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const seeded = applyXp({ xp: 0, careerLevel: "Beginner", badges: [] }, 50, "signup", {});

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: passwordHash,
      xp: seeded.xp,
      careerLevel: seeded.careerLevel,
      badges: seeded.badges
    }
  });

  res.status(201).json({
    token: signToken(user.id),
    user: serializeUser(user)
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({
    token: signToken(user.id),
    user: serializeUser(user)
  });
});

module.exports = { signup, login, signupValidators, loginValidators };
