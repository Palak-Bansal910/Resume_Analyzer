const { craftAssistantAnswer } = require("./geminiService");

const buildSystemPrompt = (resume, overview) => {
  const skills = (resume.extractedData?.matchedSkills || []).slice(0, 12).join(", ");
  const missing = (resume.extractedData?.missingSkills || []).slice(0, 10).join(", ");
  const ats = overview?.atsSimulation;
  const dna = overview?.careerDna;

  return `You are an elite AI career coach inside a local career intelligence product.
You have the user's resume analysis context:
- Match score: ${resume.score}%
- Matched skills: ${skills || "n/a"}
- Missing skills: ${missing || "n/a"}
- ATS pass probability: ${ats?.passProbability ?? "n/a"}%
- Career archetype: ${dna?.archetype ?? "n/a"} / secondary: ${dna?.secondaryArchetype ?? "n/a"}
- Risk areas: ${(dna?.riskAreas || []).slice(0, 3).join("; ") || "n/a"}

Rules:
- Be concise, actionable, and specific to this resume (no generic platitudes).
- Prefer numbered steps when giving plans.
- If unsure, say what you would verify next.
- Keep answers under 220 words unless the user asks for detail.`;
};

const coachReply = async ({ resume, overview, message, history }) => {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  const historyMessages = history.map((row) => ({
    role: row.role === "user" ? "user" : "assistant",
    content: row.content
  }));

  try {
    return await craftAssistantAnswer({
      system: buildSystemPrompt(resume, overview),
      history: historyMessages,
      message
    });
  } catch (error) {
    console.warn("Gemini coach skipped:", error.message);
    return null;
  }
};

const streamCoachReply = async ({ resume, overview, message, history, res, onComplete }) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(400).end();
    return;
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const historyMessages = history.map((row) => ({
    role: row.role === "user" ? "user" : "assistant",
    content: row.content
  }));

  let full = "";
  try {
    full = await craftAssistantAnswer({
      system: buildSystemPrompt(resume, overview),
      history: historyMessages,
      message
    });
  } catch (error) {
    console.warn("Gemini coach stream skipped:", error.message);
    const topRole = overview?.careerPrediction?.roles?.[0];
    full = `Gemini is temporarily unavailable, so here is the safest next step from your local analysis: strengthen ${topRole?.nextSkills?.[0] || "your highest-priority missing skill"} with one measurable resume bullet tied to ${topRole?.role || "the target role"}.`;
  }

  res.write(`data: ${JSON.stringify({ token: full, done: true, full })}\n\n`);
  if (typeof onComplete === "function") {
    await onComplete(full);
  }
  res.end();
};

module.exports = { coachReply, streamCoachReply };
