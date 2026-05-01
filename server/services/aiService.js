const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");
const { normalizeText } = require("./documentParserService");

const skillsPath = path.join(__dirname, "..", "..", "data", "skills_dataset.csv");
const weightsPath = path.join(__dirname, "..", "..", "data", "skill_weights.json");

const skillWeights = JSON.parse(fs.readFileSync(weightsPath, "utf-8"));
const knownSkills = Array.from(
  new Set(
    fs
      .readFileSync(skillsPath, "utf-8")
      .split(/\r?\n/)
      .slice(1)
      .map((line) => line.split(",")[0])
      .filter(Boolean)
      .map((skill) => normalizeText(skill))
  )
);

const openai =
  process.env.OPENAI_API_KEY &&
  new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

const analyzeResume = async ({ resumeText, jobDescription }) => {
  const cleanResume = normalizeText(resumeText);
  const cleanJob = normalizeText(jobDescription);

  if (!cleanResume || cleanResume.length < 50) {
    const error = new Error("Could not extract enough readable text from the resume");
    error.statusCode = 422;
    throw error;
  }

  if (!cleanJob || cleanJob.length < 30) {
    const error = new Error("Job description must include at least 30 characters");
    error.statusCode = 422;
    throw error;
  }

  const resumeSkills = extractSkills(cleanResume);
  const jobSkills = extractSkills(cleanJob);
  const matchedSkills = jobSkills.filter((skill) => resumeSkills.includes(skill));
  const missingSkills = jobSkills.filter((skill) => !resumeSkills.includes(skill));
  const skillScore = weightedSkillScore(resumeSkills, jobSkills);
  const tfidfScore = textSimilarity(cleanResume, cleanJob);
  const score = round((0.6 * tfidfScore) + (0.4 * skillScore));
  const keywords = extractKeywords(cleanJob, cleanResume);
  const fallbackSuggestions = buildSuggestions({
    score,
    missingSkills,
    keywords,
    resumeSkills
  });

  const aiImprovements = await getOpenAIImprovements({
    score,
    resumeSkills,
    jobSkills,
    missingSkills,
    resumeText: cleanResume,
    jobDescription: cleanJob
  });

  const suggestions = aiImprovements.length ? aiImprovements : fallbackSuggestions;

  return {
    score,
    suggestions,
    extractedData: {
      resumeSkills,
      jobSkills,
      matchedSkills,
      missingSkills,
      keywords,
      improvements: suggestions,
      tfidfScore,
      skillScore
    }
  };
};

const extractSkills = (text) => {
  const normalized = normalizeText(text);
  return knownSkills.filter((skill) => {
    const escaped = escapeRegExp(skill);
    return new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, "i").test(
      normalized
    );
  });
};

const weightedSkillScore = (resumeSkills, jobSkills) => {
  if (!jobSkills.length) return 0;

  const maxScore = jobSkills.reduce(
    (total, skill) => total + (skillWeights[skill] || 1),
    0
  );
  const actualScore = jobSkills.reduce((total, skill) => {
    return resumeSkills.includes(skill) ? total + (skillWeights[skill] || 1) : total;
  }, 0);

  return round((actualScore / maxScore) * 100);
};

const textSimilarity = (a, b) => {
  const tokensA = termFrequency(tokenize(a));
  const tokensB = termFrequency(tokenize(b));
  const vocabulary = new Set([...Object.keys(tokensA), ...Object.keys(tokensB)]);

  let dot = 0;
  let normA = 0;
  let normB = 0;

  vocabulary.forEach((term) => {
    const valueA = tokensA[term] || 0;
    const valueB = tokensB[term] || 0;
    dot += valueA * valueB;
    normA += valueA * valueA;
    normB += valueB * valueB;
  });

  if (!normA || !normB) return 0;
  return round((dot / (Math.sqrt(normA) * Math.sqrt(normB))) * 100);
};

const tokenize = (text) => {
  return normalizeText(text)
    .split(/[^a-z0-9+#.]+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
};

const termFrequency = (tokens) => {
  return tokens.reduce((map, token) => {
    map[token] = (map[token] || 0) + 1;
    return map;
  }, {});
};

const extractKeywords = (jobText, resumeText) => {
  const resumeTokens = new Set(tokenize(resumeText));
  const counts = termFrequency(tokenize(jobText));
  return Object.entries(counts)
    .filter(([term]) => !resumeTokens.has(term))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([term]) => term);
};

const buildSuggestions = ({ score, missingSkills, keywords, resumeSkills }) => {
  const suggestions = [];

  if (missingSkills.length) {
    suggestions.push(
      `Add evidence for these priority skills: ${missingSkills.slice(0, 6).join(", ")}.`
    );
  }

  if (keywords.length) {
    suggestions.push(
      `Mirror role-specific keywords where truthful: ${keywords.slice(0, 6).join(", ")}.`
    );
  }

  if (resumeSkills.length < 8) {
    suggestions.push("Create a focused skills section with tools, languages, and platforms.");
  }

  if (score < 70) {
    suggestions.push("Rewrite project bullets to connect your work directly to the job requirements.");
  }

  suggestions.push("Quantify business impact with numbers, scale, savings, speed, or quality metrics.");
  return suggestions.slice(0, 5);
};

const getOpenAIImprovements = async (payload) => {
  if (!openai) return [];

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a concise resume optimization expert. Return JSON only with an improvements array of 3 to 5 specific strings."
        },
        {
          role: "user",
          content: JSON.stringify({
            score: payload.score,
            resumeSkills: payload.resumeSkills,
            jobSkills: payload.jobSkills,
            missingSkills: payload.missingSkills,
            resumeExcerpt: payload.resumeText.slice(0, 5000),
            jobDescription: payload.jobDescription.slice(0, 5000)
          })
        }
      ],
      temperature: 0.2
    });

    const json = JSON.parse(completion.choices[0].message.content);
    return Array.isArray(json.improvements)
      ? json.improvements.filter(Boolean).slice(0, 5)
      : [];
  } catch (error) {
    console.warn("OpenAI suggestions skipped:", error.message);
    return [];
  }
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const round = (value) => Math.round(value * 100) / 100;

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "you",
  "your",
  "are",
  "will",
  "from",
  "have",
  "has",
  "our",
  "can",
  "but",
  "not",
  "all",
  "any",
  "into",
  "using",
  "use",
  "work",
  "team",
  "role",
  "job",
  "experience"
]);

module.exports = { analyzeResume };
