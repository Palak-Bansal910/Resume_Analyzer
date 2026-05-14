const fs = require("fs");
const path = require("path");

const weightsPath = path.join(__dirname, "..", "..", "data", "skill_weights.json");
const skillWeights = JSON.parse(fs.readFileSync(weightsPath, "utf-8"));

const ROLE_BLUEPRINTS = [
  {
    role: "Frontend Product Engineer",
    skills: ["react", "javascript", "html", "css", "api", "testing"],
    baseSalary: 85000,
    ceiling: 165000
  },
  {
    role: "Full-Stack SaaS Engineer",
    skills: ["react", "nodejs", "postgresql", "api", "security", "testing"],
    baseSalary: 90000,
    ceiling: 180000
  },
  {
    role: "Machine Learning Engineer",
    skills: ["python", "machine learning", "deep learning", "nlp", "sql", "cloud"],
    baseSalary: 105000,
    ceiling: 210000
  },
  {
    role: "Data Intelligence Analyst",
    skills: ["python", "sql", "excel", "power bi", "data analysis", "communication"],
    baseSalary: 70000,
    ceiling: 135000
  },
  {
    role: "AI Product Builder",
    skills: ["ai", "api", "react", "python", "communication", "project management"],
    baseSalary: 95000,
    ceiling: 190000
  }
];

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const round = (value) => Math.round(value * 100) / 100;

const getResumeSkills = (resume) =>
  Array.from(new Set((resume.extractedData?.resumeSkills || []).map(normalize))).filter(Boolean);

const getJobSkills = (resume) =>
  Array.from(new Set((resume.extractedData?.jobSkills || []).map(normalize))).filter(Boolean);

const getMissingSkills = (resume) =>
  Array.from(new Set((resume.extractedData?.missingSkills || []).map(normalize))).filter(Boolean);

const scoreSkillFit = (skills, requiredSkills) => {
  if (!requiredSkills.length) return 0;
  const total = requiredSkills.reduce((sum, skill) => sum + (skillWeights[skill] || 1), 0);
  const matched = requiredSkills.reduce(
    (sum, skill) => (skills.includes(skill) ? sum + (skillWeights[skill] || 1) : sum),
    0
  );
  return round((matched / total) * 100);
};

const extractSignals = (resume) => {
  const text = normalize(`${resume.text} ${resume.jobDescription}`);
  const skills = getResumeSkills(resume);

  return {
    analytical: signalScore(skills, text, ["python", "sql", "data analysis", "machine learning", "algorithms"]),
    creative: signalScore(skills, text, ["react", "css", "html", "power bi"], ["designed", "built", "created"]),
    leadership: signalScore(skills, text, ["project management", "communication", "teamwork"], ["led", "owned", "managed"]),
    execution: signalScore(skills, text, ["git", "testing", "docker", "api"], ["shipped", "deployed", "delivered"]),
    adaptability: signalScore(skills, text, ["cloud", "ai", "research", "security"], ["learned", "improved", "optimized"])
  };
};

const signalScore = (skills, text, skillNeedles, wordNeedles = []) => {
  const skillHits = skillNeedles.filter((skill) => skills.includes(skill)).length;
  const wordHits = wordNeedles.filter((word) => text.includes(word)).length;
  return clamp(35 + skillHits * 13 + wordHits * 8 + Math.min(12, skills.length));
};

const estimateSeniority = (resume) => {
  const text = normalize(resume.text);
  const leadershipWords = ["led", "architected", "owned", "mentored", "scaled", "strategy"];
  const hits = leadershipWords.filter((word) => text.includes(word)).length;
  if (resume.score >= 82 && hits >= 2) return "Senior-ready";
  if (resume.score >= 68) return "Mid-level";
  return "Emerging";
};

module.exports = {
  ROLE_BLUEPRINTS,
  clamp,
  estimateSeniority,
  extractSignals,
  getJobSkills,
  getMissingSkills,
  getResumeSkills,
  normalize,
  round,
  scoreSkillFit,
  skillWeights
};
