const Resume = require("../models/Resume");
const asyncHandler = require("../utils/asyncHandler");

const getProfile = asyncHandler(async (req, res) => {
  const [totalResumes, latestResume] = await Promise.all([
    Resume.countDocuments({ userId: req.user._id }),
    Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 }).select("score createdAt")
  ]);

  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      createdAt: req.user.createdAt
    },
    stats: {
      totalResumes,
      latestScore: latestResume?.score || null,
      latestAnalysisAt: latestResume?.createdAt || null
    }
  });
});

module.exports = { getProfile };
