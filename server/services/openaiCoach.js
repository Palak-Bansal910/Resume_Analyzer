const OpenAI = require("openai");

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
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const messages = [
    { role: "system", content: buildSystemPrompt(resume, overview) },
    ...history.map((row) => ({
      role: row.role === "user" ? "user" : "assistant",
      content: row.content
    })),
    { role: "user", content: message }
  ];

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.55,
    max_tokens: 600,
    messages
  });

  const text = completion.choices[0]?.message?.content?.trim();
  return text || null;
};

const streamCoachReply = async ({ resume, overview, message, history, res, onComplete }) => {
  if (!process.env.OPENAI_API_KEY) {
    res.status(400).end();
    return;
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const stream = await client.chat.completions.create({
    model,
    temperature: 0.55,
    max_tokens: 800,
    stream: true,
    messages: [
      { role: "system", content: buildSystemPrompt(resume, overview) },
      ...history.map((row) => ({
        role: row.role === "user" ? "user" : "assistant",
        content: row.content
      })),
      { role: "user", content: message }
    ]
  });

  let full = "";
  for await (const chunk of stream) {
    const piece = chunk.choices[0]?.delta?.content || "";
    if (piece) {
      full += piece;
      res.write(`data: ${JSON.stringify({ token: piece })}\n\n`);
    }
  }
  res.write(`data: ${JSON.stringify({ done: true, full })}\n\n`);
  if (typeof onComplete === "function") {
    await onComplete(full);
  }
  res.end();
};

module.exports = { coachReply, streamCoachReply };
