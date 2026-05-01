const { body, param } = require("express-validator");
const Resume = require("../models/Resume");
const asyncHandler = require("../utils/asyncHandler");
const validate = require("../utils/validation");
const { parseResumeFile } = require("../services/documentParserService");
const { analyzeResume } = require("../services/aiService");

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

  const resume = await Resume.create({
    userId: req.user._id,
    originalName: req.file.originalname,
    fileUrl: `/uploads/${req.file.filename}`,
    text: resumeText,
    jobDescription: req.body.jobDescription,
    extractedData: analysis.extractedData,
    score: analysis.score,
    suggestions: analysis.suggestions
  });

  res.status(201).json({ resume });
});

const getHistory = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .select("originalName score extractedData.missingSkills extractedData.matchedSkills createdAt");

  res.json({ resumes });
});

const getResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!resume) {
    return res.status(404).json({ message: "Resume analysis not found" });
  }

  res.json({ resume });
});

module.exports = {
  uploadResume,
  getHistory,
  getResume,
  uploadValidators,
  idValidators
};
