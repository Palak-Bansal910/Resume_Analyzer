const express = require("express");
const {
  answerValidator,
  coach,
  coachStream,
  coachValidator,
  getAts,
  getCareerDna,
  getCareerMap,
  getChatHistory,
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
} = require("../controllers/intelligenceController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/:resumeId/chat/history", resumeIdValidator, getChatHistory);
router.post("/:resumeId/coach/stream", coachValidator, coachStream);

router.get("/:resumeId/overview", resumeIdValidator, getOverview);
router.get("/:resumeId/career-dna", resumeIdValidator, getCareerDna);
router.get("/:resumeId/ats", resumeIdValidator, getAts);
router.get("/:resumeId/prediction", resumeIdValidator, getPrediction);
router.get("/:resumeId/personas", resumeIdValidator, getPersonas);
router.get("/:resumeId/recruiter-scan", resumeIdValidator, getRecruiterScan);
router.get("/:resumeId/career-map", resumeIdValidator, getCareerMap);
router.post("/:resumeId/interview/start", resumeIdValidator, startInterview);
router.post("/:resumeId/interview/answer", answerValidator, scoreAnswer);
router.post("/:resumeId/skill-evolution", skillValidator, simulateSkill);
router.post("/:resumeId/rewrite-line", rewriteValidator, rewriteResumeLine);
router.post("/:resumeId/coach", coachValidator, coach);

module.exports = router;
