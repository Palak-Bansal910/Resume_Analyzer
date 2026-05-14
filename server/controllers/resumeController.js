const { body, param } = require("express-validator");
const { prisma } = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const validate = require("../utils/validation");
const { parseResumeFile } = require("../services/documentParserService");
const { analyzeResume } = require("../services/aiService");
const { applyXp } = require("../utils/gamification");
const { serializeResume } = require("../utils/serializers");

const uploadValidators = [
  body("jobDescription")
    .trim()
    .isLength({ min: 30, max: 15000 })
    .withMessage("Job description must be between 30 and 15000 characters"),
  validate
];

const idValidators = [param("id").isUUID().withMessage("Invalid resume id"), validate];

const uploadResume = asyncHandler(async (req, res) => {
  const resumeText = await parseResumeFile(req.file);
  const analysis = await analyzeResume({
    resumeText,
    jobDescription: req.body.jobDescription
  });

  const priorCount = await prisma.resume.count({ where: { userId: req.user.id } });

  const resume = await prisma.resume.create({
    data: {
      userId: req.user.id,
      originalName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      text: resumeText,
      jobDescription: req.body.jobDescription,
      extractedData: analysis.extractedData,
      score: analysis.score,
      suggestions: analysis.suggestions
    }
  });

  await prisma.analysisHistory.create({
    data: {
      userId: req.user.id,
      resumeId: resume.id,
      eventType: "upload",
      snapshot: { originalName: resume.originalName, score: analysis.score },
      score: analysis.score
    }
  });

  const next = applyXp(
    {
      xp: req.user.xp,
      careerLevel: req.user.careerLevel,
      badges: req.user.badges
    },
    40,
    "upload",
    { score: analysis.score, firstUpload: priorCount === 0 }
  );

  await prisma.user.update({
    where: { id: req.user.id },
    data: {
      xp: next.xp,
      careerLevel: next.careerLevel,
      badges: next.badges
    }
  });

  res.status(201).json({ resume: serializeResume(resume) });
});

const getHistory = asyncHandler(async (req, res) => {
  const resumes = await prisma.resume.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      originalName: true,
      score: true,
      extractedData: true,
      createdAt: true
    }
  });

  res.json({ resumes });
});

const getResume = asyncHandler(async (req, res) => {
  const resume = await prisma.resume.findFirst({
    where: { id: req.params.id, userId: req.user.id }
  });

  if (!resume) {
    return res.status(404).json({ message: "Resume analysis not found" });
  }

  res.json({ resume: serializeResume(resume) });
});

module.exports = {
  uploadResume,
  getHistory,
  getResume,
  uploadValidators,
  idValidators
};
