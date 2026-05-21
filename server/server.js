const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const { connectMongo, mongoose } = require("./lib/mongo");
// AUTH TEMPORARILY DISABLED:
// Keep the auth route module available for restoration, but do not require it
// during demo mode. Requiring authRoutes loads authController -> bcrypt, which
// can crash startup when auth dependencies are not installed/built correctly.
// const authRoutes = require("./routes/authRoutes");
const intelligenceRoutes = require("./routes/intelligenceRoutes");
const userRoutes = require("./routes/userRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");

const app = express();
const port = process.env.PORT || 5000;

let databaseReady = false;

async function connectDatabase() {
  await connectMongo();
  databaseReady = true;
}

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = new Set([
        process.env.CLIENT_URL || "http://localhost:5173",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
      ]);

      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 150,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", async (_req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.json({
      status: "ok",
      service: "resume-analyzer-api",
      database: "connected"
    });
  } catch (_error) {
    res.status(503).json({
      status: "error",
      service: "resume-analyzer-api",
      database: "disconnected"
    });
  }
});

app.use("/api", (_req, res, next) => {
  if (databaseReady) return next();
  res.status(503).json({
    message:
      "Database unavailable. Start MongoDB (for example: npm run docker:db from the repo root) and verify MONGODB_URI in .env."
  });
});

// AUTH TEMPORARILY DISABLED:
// app.use("/api/auth", authRoutes);
app.use("/api/auth", (_req, res) => {
  res.status(503).json({
    message: "Authentication is temporarily disabled. The app is running with a demo user."
  });
});
app.use("/api/user", userRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/intelligence", intelligenceRoutes);
app.use(notFound);
app.use(errorHandler);

connectDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`API server listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to connect to database:", error.message);
    process.exit(1);
  });
