const { prisma } = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const { serializeUser } = require("../utils/serializers");

const getProfile = asyncHandler(async (req, res) => {
  const [totalResumes, latestResume] = await Promise.all([
    prisma.resume.count({ where: { userId: req.user.id } }),
    prisma.resume.findFirst({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      select: { score: true, createdAt: true }
    })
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
