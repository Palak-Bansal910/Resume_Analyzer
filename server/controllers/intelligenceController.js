const { body, param } = require("express-validator");
const Resume = require("../models/Resume");
const asyncHandler = require("../utils/asyncHandler");
const validate = require("../utils/validation");
const { buildCareerDna } = require("../ai_engines/careerDna");
const { predictCareer } = require("../ai_engines/careerPredictor");
const { simulateAts } = require("../ai_engines/atsSimulator");
const { analyzePersonas } = require("../ai_engines/personaAnalyzer");
const { evolveSkill } = require("../ai_engines/skillEvolution");
const { createInterview, evaluateAnswer } = require("../ai_engines/interviewEngine");
const { rewriteLine } = require("../ai_engines/rewriteEngine");
const { simulateRecruiterScan } = require("../ai_engines/recruiterSimulator");
const { buildCareerMap } = require("../ai_engines/careerMap");

const resumeIdRules = [
  param("resumeId").isMongoId().withMessage("Invalid resume id"),
];

const resumeIdValidator = [
  ...resumeIdRules,
  validate
];

const skillValidator = [
  ...resumeIdRules,
  body("skill").trim().isLength({ min: 2, max: 60 }).withMessage("Skill is required"),
  validate
];

const answerValidator = [
  ...resumeIdRules,
  body("question").trim().isLength({ min: 10, max: 1000 }).withMessage("Question is required"),
  body("answer").trim().isLength({ min: 10, max: 4000 }).withMessage("Answer is required"),
  validate
];

const rewriteValidator = [
  ...resumeIdRules,
  body("line").trim().isLength({ min: 8, max: 800 }).withMessage("Resume line is required"),
  validate
];

const coachValidator = [
  ...resumeIdRules,
  body("message").trim().isLength({ min: 3, max: 1000 }).withMessage("Message is required"),
  validate
];

const getOverview = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const payload = buildOverview(resume);
  await saveInsights(resume, payload);
  res.json(payload);
});

const getCareerDna = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const careerDna = buildCareerDna(resume);
  await saveInsights(resume, { careerDna });
  res.json({ careerDna });
});

const getAts = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const atsSimulation = simulateAts(resume);
  await saveInsights(resume, { atsSimulation });
  res.json({ atsSimulation });
});

const getPrediction = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const careerPrediction = predictCareer(resume);
  await saveInsights(resume, { careerPrediction });
  res.json({ careerPrediction });
});

const getPersonas = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const personaAnalysis = analyzePersonas(resume);
  await saveInsights(resume, { personaAnalysis });
  res.json({ personaAnalysis });
});

const getRecruiterScan = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const recruiterScan = simulateRecruiterScan(resume);
  await saveInsights(resume, { recruiterScan });
  res.json({ recruiterScan });
});

const getCareerMap = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const careerMap = buildCareerMap(resume);
  await saveInsights(resume, { careerMap });
  res.json({ careerMap });
});

const startInterview = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  res.json({ interview: createInterview(resume, { stressMode: req.body?.stressMode }) });
});

const scoreAnswer = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  res.json({ evaluation: evaluateAnswer(resume, req.body) });
});

const simulateSkill = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  res.json({ evolution: evolveSkill(resume, req.body.skill) });
});

const rewriteResumeLine = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  res.json({ rewrite: rewriteLine(resume, req.body.line) });
});

const coach = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const overview = buildOverview(resume);
  const message = req.body.message.toLowerCase();
  const topRole = overview.careerPrediction.roles[0];
  const ats = overview.atsSimulation;

  let answer = `Your strongest next move is ${topRole.nextSkills[0] || "a proof-heavy project"} because it improves fit for ${topRole.role}.`;
  if (message.includes("score") || message.includes("low")) {
    answer = `Your score is mostly constrained by ATS keyword coverage (${ats.keywordScore}%) and missing skills: ${ats.missingKeywords.slice(0, 4).join(", ") || "none detected"}.`;
  } else if (message.includes("learn") || message.includes("next")) {
    answer = `Learn ${topRole.nextSkills.slice(0, 3).join(", ") || "advanced project storytelling"} next, then add one measurable project bullet for each.`;
  } else if (message.includes("interview")) {
    answer = "Practice one ownership story, one failure/debugging story, and one metric-backed technical deep dive. The interview simulator can score each answer.";
  }

  res.json({
    reply: {
      answer,
      suggestedPrompts: [
        "Why is my score low?",
        "What should I learn next?",
        "How do I pass the recruiter scan?"
      ]
    }
  });
});

const buildOverview = (resume) => ({
  careerDna: buildCareerDna(resume),
  careerPrediction: predictCareer(resume),
  atsSimulation: simulateAts(resume),
  personaAnalysis: analyzePersonas(resume),
  recruiterScan: simulateRecruiterScan(resume),
  careerMap: buildCareerMap(resume)
});

const findResume = async (req) => {
  const resume = await Resume.findOne({ _id: req.params.resumeId, userId: req.user._id });
  if (!resume) {
    const error = new Error("Resume analysis not found");
    error.statusCode = 404;
    throw error;
  }
  return resume;
};

const saveInsights = async (resume, insights) => {
  resume.intelligence = {
    ...(resume.intelligence || {}),
    ...insights,
    updatedAt: new Date()
  };
  await resume.save();
};

module.exports = {
  answerValidator,
  coach,
  coachValidator,
  getAts,
  getCareerDna,
  getCareerMap,
  getOverview,
  getPersonas,
  getPrediction,
  getRecruiterScan,
  resumeIdValidator,
  rewriteResumeLine,
  rewriteValidator,
  scoreAnswer,
  simulateSkill,
  skillValidator,
  startInterview
};
