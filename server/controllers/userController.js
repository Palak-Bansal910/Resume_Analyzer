const { Resume } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { serializeUser } = require("../utils/serializers");

const getProfile = asyncHandler(async (req, res) => {
  const [totalResumes, latestResume] = await Promise.all([
    Resume.countDocuments({ user: req.user.id }),
    Resume.findOne({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select({ score: 1, createdAt: 1 })
      .lean()
  ]);

  res.json({
    user: serializeUser(req.user),
    stats: {
      totalResumes,
      latestScore: latestResume?.score ?? null,
      latestAnalysisAt: latestResume?.createdAt ?? null
    }
  });
});

module.exports = { getProfile };
