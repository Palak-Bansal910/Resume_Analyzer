const { body, param } = require("express-validator");
const { prisma } = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const validate = require("../utils/validation");
const { buildCareerDna } = require("../ai_engines/dnaAnalyzer");
const { predictCareer } = require("../ai_engines/careerPredictor");
const { simulateAts } = require("../ai_engines/atsEngine");
const { analyzePersonas } = require("../ai_engines/personaAnalyzer");
const { evolveSkill } = require("../ai_engines/skillEvolution");
const { createInterview, evaluateAnswer } = require("../ai_engines/interviewEngine");
const { rewriteLine } = require("../ai_engines/rewriteEngine");
const { simulateRecruiterScan } = require("../ai_engines/recruiterSimulation");
const { buildCareerMap } = require("../ai_engines/careerMap");
const { coachReply, streamCoachReply } = require("../services/openaiCoach");

const resumeIdRules = [param("resumeId").isUUID().withMessage("Invalid resume id")];

const resumeIdValidator = [...resumeIdRules, validate];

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
  await prisma.analysisHistory.create({
    data: {
      userId: resume.userId,
      resumeId: resume.id,
      eventType: "overview",
      score: resume.score,
      snapshot: { sections: Object.keys(payload) }
    }
  });
  res.json(payload);
});

const getCareerDna = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const careerDna = buildCareerDna(resume);
  await saveInsights(resume, { careerDna });
  await prisma.careerDNAProfile.upsert({
    where: { resumeId: resume.id },
    create: {
      userId: resume.userId,
      resumeId: resume.id,
      archetype: careerDna.archetype,
      profile: careerDna
    },
    update: {
      archetype: careerDna.archetype,
      profile: careerDna
    }
  });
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
  const interview = createInterview(resume, { stressMode: req.body?.stressMode });
  await prisma.interviewSession.create({
    data: {
      userId: req.user.id,
      resumeId: resume.id,
      stressMode: interview.mode === "stress",
      sessionData: interview
    }
  });
  res.json({ interview });
});

const scoreAnswer = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const evaluation = evaluateAnswer(resume, req.body);

  const session = await prisma.interviewSession.findFirst({
    where: { userId: req.user.id, resumeId: resume.id },
    orderBy: { createdAt: "desc" }
  });

  if (session) {
    const existing = session.evaluations;
    const list = Array.isArray(existing) ? [...existing] : [];
    list.push({
      at: new Date().toISOString(),
      question: req.body.question,
      ...evaluation
    });
    await prisma.interviewSession.update({
      where: { id: session.id },
      data: { evaluations: list }
    });
  }

  res.json({ evaluation });
});

const simulateSkill = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  res.json({ evolution: evolveSkill(resume, req.body.skill) });
});

const rewriteResumeLine = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  res.json({ rewrite: rewriteLine(resume, req.body.line) });
});

const buildFallbackCoachAnswer = (overview, message) => {
  const topRole = overview.careerPrediction.roles[0];
  const ats = overview.atsSimulation;
  const lower = message.toLowerCase();

  let answer = `Your strongest next move is ${topRole.nextSkills[0] || "a proof-heavy project"} because it improves fit for ${topRole.role}.`;
  if (lower.includes("score") || lower.includes("low")) {
    answer = `Your score is mostly constrained by ATS keyword coverage (${ats.keywordScore}%) and missing skills: ${ats.missingKeywords.slice(0, 4).join(", ") || "none detected"}.`;
  } else if (lower.includes("learn") || lower.includes("next")) {
    answer = `Learn ${topRole.nextSkills.slice(0, 3).join(", ") || "advanced project storytelling"} next, then add one measurable project bullet for each.`;
  } else if (lower.includes("interview")) {
    answer =
      "Practice one ownership story, one failure or debugging story, and one metric-backed technical deep dive. The interview simulator scores clarity, confidence, and communication.";
  }
  return answer;
};

const coach = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const overview = buildOverview(resume);

  const history = await prisma.chatMessage.findMany({
    where: { resumeId: resume.id, userId: req.user.id },
    orderBy: { createdAt: "asc" },
    take: 24
  });

  await prisma.chatMessage.create({
    data: {
      userId: req.user.id,
      resumeId: resume.id,
      role: "user",
      content: req.body.message
    }
  });

  let answer = await coachReply({
    resume,
    overview,
    message: req.body.message,
    history
  });

  if (!answer) {
    answer = buildFallbackCoachAnswer(overview, req.body.message);
  }

  await prisma.chatMessage.create({
    data: {
      userId: req.user.id,
      resumeId: resume.id,
      role: "assistant",
      content: answer
    }
  });

  await prisma.user.update({
    where: { id: req.user.id },
    data: { xp: { increment: 5 } }
  });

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

const coachStream = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const overview = buildOverview(resume);

  const history = await prisma.chatMessage.findMany({
    where: { resumeId: resume.id, userId: req.user.id },
    orderBy: { createdAt: "asc" },
    take: 24
  });

  await prisma.chatMessage.create({
    data: {
      userId: req.user.id,
      resumeId: resume.id,
      role: "user",
      content: req.body.message
    }
  });

  if (!process.env.OPENAI_API_KEY) {
    const answer = buildFallbackCoachAnswer(overview, req.body.message);
    await prisma.chatMessage.create({
      data: {
        userId: req.user.id,
        resumeId: resume.id,
        role: "assistant",
        content: answer
      }
    });
    await prisma.user.update({
      where: { id: req.user.id },
      data: { xp: { increment: 5 } }
    });
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.write(`data: ${JSON.stringify({ token: answer, done: true, full: answer })}\n\n`);
    res.end();
    return;
  }

  await streamCoachReply({
    resume,
    overview,
    message: req.body.message,
    history,
    res,
    onComplete: async (full) => {
      const text = full?.trim() || buildFallbackCoachAnswer(overview, req.body.message);
      await prisma.chatMessage.create({
        data: {
          userId: req.user.id,
          resumeId: resume.id,
          role: "assistant",
          content: text
        }
      });
      await prisma.user.update({
        where: { id: req.user.id },
        data: { xp: { increment: 5 } }
      });
    }
  });
});

const getChatHistory = asyncHandler(async (req, res) => {
  const resume = await findResume(req);
  const messages = await prisma.chatMessage.findMany({
    where: { resumeId: resume.id, userId: req.user.id },
    orderBy: { createdAt: "asc" },
    take: 80,
    select: { role: true, content: true, createdAt: true }
  });
  res.json({ messages });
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
  const resume = await prisma.resume.findFirst({
    where: { id: req.params.resumeId, userId: req.user.id }
  });
  if (!resume) {
    const error = new Error("Resume analysis not found");
    error.statusCode = 404;
    throw error;
  }
  return resume;
};

const saveInsights = async (resume, insights) => {
  const current = resume.intelligence && typeof resume.intelligence === "object" ? resume.intelligence : {};
  const next = { ...current, ...insights, updatedAt: new Date().toISOString() };
  await prisma.resume.update({
    where: { id: resume.id },
    data: { intelligence: next }
  });
  resume.intelligence = next;
};

module.exports = {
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
};
