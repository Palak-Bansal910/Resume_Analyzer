const { clamp, getJobSkills, getMissingSkills, getResumeSkills, normalize, round } = require("./profileUtils");
const { generateGeminiJson } = require("../services/geminiService");

const keywordDensity = (resume) => {
  const text = normalize(resume.text);
  const words = text.split(/\s+/).filter(Boolean);
  const jobSkills = getJobSkills(resume);
  if (!words.length || !jobSkills.length) return [];

  return jobSkills.slice(0, 20).map((skill) => {
    const re = new RegExp(`\\b${escapeRegex(skill)}\\b`, "g");
    const matches = resume.text.toLowerCase().match(re) || [];
    const count = matches.length;
    const density = round((count / words.length) * 100);
    return { skill, count, densityPercent: density };
  });
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const simulateAts = (resume) => {
  const resumeSkills = getResumeSkills(resume);
  const jobSkills = getJobSkills(resume);
  const missingKeywords = getMissingSkills(resume);
  const text = normalize(resume.text);
  const densities = keywordDensity(resume);

  const formattingScore = scoreFormatting(text);
  const keywordScore = jobSkills.length
    ? ((jobSkills.length - missingKeywords.length) / jobSkills.length) * 100
    : 45;
  const evidenceScore = scoreEvidence(text);
  const passProbability = round(clamp(keywordScore * 0.55 + formattingScore * 0.2 + evidenceScore * 0.25));

  const rejectionReasons = [
    ...missingKeywords.slice(0, 7).map((skill) => `Missing or weak keyword evidence: ${skill}`),
    ...(evidenceScore < 60 ? ["Few quantified outcomes. ATS and recruiters both reward measurable impact."] : []),
    ...(formattingScore < 70 ? ["Possible parsing risk from sparse section structure or unusual formatting."] : [])
  ].slice(0, 8);

  const topSparse = densities.filter((d) => d.count === 0).slice(0, 6).map((d) => d.skill);

  return {
    atsScore: passProbability,
    passProbability,
    atsPassProbability: passProbability,
    formattingScore: round(formattingScore),
    keywordScore: round(keywordScore),
    evidenceScore: round(evidenceScore),
    missingKeywords,
    sparseKeywords: topSparse,
    keywordDensity: densities.slice(0, 12),
    detectedKeywords: resumeSkills.filter((skill) => jobSkills.includes(skill)),
    formattingIssues:
      formattingScore < 70
        ? ["Add clearer standard sections such as Summary, Skills, Experience, Projects, and Education."]
        : [],
    rejectionReasons,
    improvementTips: buildImprovementTips(missingKeywords, evidenceScore, formattingScore),
    verdict:
      passProbability >= 80
        ? "Likely ATS pass"
        : passProbability >= 58
          ? "Borderline ATS pass"
          : "Likely filtered before human review"
  };
};

const generateAtsSimulation = async (resume) => {
  const fallback = simulateAts(resume);
  const result = await generateGeminiJson({
    fallback,
    temperature: 0.2,
    prompt: JSON.stringify({
      instruction:
        "Simulate how an ATS would screen this resume against the job description. Return JSON only with atsScore, missingKeywords, formattingIssues, passProbability, rejectionReasons, improvementTips, and verdict. Scores must be 0-100.",
      fallback,
      resumeExcerpt: String(resume.text || "").slice(0, 6000),
      jobDescription: String(resume.jobDescription || "").slice(0, 5000)
    })
  });

  return normalizeAtsResult(result, fallback);
};

const normalizeAtsResult = (result, fallback) => {
  const passProbability = clamp(Number(result.passProbability ?? result.atsScore ?? fallback.passProbability));
  return {
    ...fallback,
    atsScore: passProbability,
    passProbability,
    atsPassProbability: passProbability,
    missingKeywords: normalizeList(result.missingKeywords, fallback.missingKeywords),
    formattingIssues: normalizeList(result.formattingIssues, fallback.formattingIssues),
    rejectionReasons: normalizeList(result.rejectionReasons, fallback.rejectionReasons),
    improvementTips: normalizeList(result.improvementTips, fallback.improvementTips),
    verdict: typeof result.verdict === "string" && result.verdict.trim() ? result.verdict.trim() : fallback.verdict
  };
};

const normalizeList = (value, fallback) =>
  Array.isArray(value) ? value.filter(Boolean).map(String).slice(0, 10) : fallback;

const buildImprovementTips = (missingKeywords, evidenceScore, formattingScore) => [
  ...missingKeywords.slice(0, 4).map((skill) => `Add truthful, metric-backed evidence for ${skill}.`),
  evidenceScore < 70 ? "Rewrite bullets to include measurable impact, scale, or efficiency gains." : null,
  formattingScore < 70 ? "Use conventional headings and avoid dense tables or graphics for ATS parsing." : null
].filter(Boolean).slice(0, 6);

const scoreFormatting = (text) => {
  const sectionHits = ["experience", "projects", "skills", "education", "summary"].filter((word) =>
    text.includes(word)
  ).length;
  return clamp(46 + sectionHits * 10 + Math.min(14, text.length / 900));
};

const scoreEvidence = (text) => {
  const metricHits = (text.match(/\b\d+%?|\$|x\b/g) || []).length;
  const actionHits = ["built", "led", "improved", "reduced", "increased", "automated", "deployed"].filter((word) =>
    text.includes(word)
  ).length;
  return clamp(38 + metricHits * 7 + actionHits * 6);
};

module.exports = { generateAtsSimulation, simulateAts, keywordDensity };
