const express = require("express");
const {
  getHistory,
  getResume,
  idValidators,
  uploadResume,
  uploadValidators
} = require("../controllers/resumeController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(protect);
router.post("/upload", upload.single("resume"), uploadValidators, uploadResume);
router.get("/history", getHistory);
router.get("/:id", idValidators, getResume);

module.exports = router;
