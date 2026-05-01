const { clamp, extractSignals, getMissingSkills, getResumeSkills, round } = require("./profileUtils");

const buildCareerDna = (resume) => {
  const signals = extractSignals(resume);
  const skills = getResumeSkills(resume);
  const missing = getMissingSkills(resume);

  const traits = Object.entries(signals).map(([trait, score]) => ({
    trait: trait.charAt(0).toUpperCase() + trait.slice(1),
    score: round(score)
  }));

  const hiddenStrengths = [
    skills.includes("api") && skills.includes("react") ? "Can translate backend logic into product experience" : null,
    skills.includes("python") && skills.includes("sql") ? "Strong data-to-decision foundation" : null,
    skills.includes("communication") ? "Can explain technical work across audiences" : null,
    resume.score >= 80 ? "Already aligned to target role language" : null
  ].filter(Boolean);

  const riskAreas = [
    missing.length ? `Missing target-role proof for ${missing.slice(0, 3).join(", ")}` : null,
    signals.leadership < 58 ? "Leadership signal is underdeveloped" : null,
    signals.execution < 58 ? "Execution proof needs sharper outcomes" : null
  ].filter(Boolean);

  return {
    archetype: selectArchetype(signals),
    traits,
    hiddenStrengths: hiddenStrengths.length ? hiddenStrengths : ["Broad skill foundation with room to specialize"],
    riskAreas: riskAreas.length ? riskAreas : ["No severe risk area detected from current resume"],
    careerLevel: resume.score >= 80 ? "Elite-ready" : resume.score >= 62 ? "Pro track" : "Builder track",
    badgeScore: clamp(Math.round(resume.score + traits.reduce((sum, item) => sum + item.score, 0) / traits.length / 8), 0, 100)
  };
};

const selectArchetype = (signals) => {
  const sorted = Object.entries(signals).sort((a, b) => b[1] - a[1]);
  const [top] = sorted[0];
  const names = {
    analytical: "Systems Analyst",
    creative: "Product Maker",
    leadership: "Execution Leader",
    execution: "Shipping Machine",
    adaptability: "Adaptive Technologist"
  };
  return names[top] || "Career Builder";
};

module.exports = { buildCareerDna };
