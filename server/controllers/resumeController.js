const { body, param } = require("express-validator");
const { Resume, AnalysisHistory, User } = require("../models");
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

const idValidators = [
  param("id").isMongoId().withMessage("Invalid resume id"),
  validate
];

const uploadResume = asyncHandler(async (req, res) => {
  const resumeText = await parseResumeFile(req.file);
  const analysis = await analyzeResume({
    resumeText,
    jobDescription: req.body.jobDescription
  });

  const priorCount = await Resume.countDocuments({ user: req.user.id });

  const resume = await Resume.create({
    user: req.user.id,
    originalName: req.file.originalname,
    fileUrl: `/uploads/${req.file.filename}`,
    text: resumeText,
    jobDescription: req.body.jobDescription,
    extractedData: analysis.extractedData,
    score: analysis.score,
    suggestions: analysis.suggestions
  });

  await AnalysisHistory.create({
    user: req.user.id,
    resume: resume._id,
    eventType: "upload",
    snapshot: { originalName: resume.originalName, score: analysis.score },
    score: analysis.score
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

  await User.findByIdAndUpdate(req.user.id, {
    xp: next.xp,
    careerLevel: next.careerLevel,
    badges: next.badges
  });

  res.status(201).json({ resume: serializeResume(resume) });
});

const getHistory = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .select("originalName score extractedData createdAt")
    .lean();

  res.json({ resumes });
});

const getResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user.id }).lean();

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
