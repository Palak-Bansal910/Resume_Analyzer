const { clamp, extractSignals, getMissingSkills, getResumeSkills, round } = require("./profileUtils");

const ARCHETYPE_LABELS = {
  innovator: "Innovator",
  builder: "Builder",
  strategist: "Strategist",
  visionary: "Visionary"
};

const buildCareerDna = (resume) => {
  const signals = extractSignals(resume);
  const skills = getResumeSkills(resume);
  const missing = getMissingSkills(resume);

  const traits = Object.entries(signals).map(([trait, score]) => ({
    trait: trait.charAt(0).toUpperCase() + trait.slice(1),
    score: round(score)
  }));

  const personalityIndicators = traits.map((t) => ({
    label: t.trait,
    value: t.score,
    hint: personalityHint(t.trait, t.score)
  }));

  const leadershipTraits = traits.filter((t) =>
    ["Leadership", "Execution", "Analytical"].includes(t.trait)
  );
  const creativityScore = signals.creative;
  const technicalDepth = round((signals.analytical + signals.execution) / 2);
  const communicationAbility = round((signals.leadership + signals.creative) / 2);

  const hiddenStrengths = [
    skills.includes("api") && skills.includes("react")
      ? "Can translate backend logic into product experience"
      : null,
    skills.includes("python") && skills.includes("sql") ? "Strong data-to-decision foundation" : null,
    skills.includes("communication") ? "Can explain technical work across audiences" : null,
    resume.score >= 80 ? "Already aligned to target role language" : null
  ].filter(Boolean);

  const riskAreas = [
    missing.length ? `Missing target-role proof for ${missing.slice(0, 3).join(", ")}` : null,
    signals.leadership < 58 ? "Leadership signal is underdeveloped" : null,
    signals.execution < 58 ? "Execution proof needs sharper outcomes" : null
  ].filter(Boolean);

  const { primary, secondary } = selectArchetypes(signals);

  return {
    archetype: primary,
    secondaryArchetype: secondary,
    archetypeKey: primary.toLowerCase().replace(/\s+/g, "_"),
    personalityIndicators,
    leadershipTraits,
    creativityScore: round(creativityScore),
    technicalDepth,
    communicationAbility,
    traits,
    hiddenStrengths: hiddenStrengths.length ? hiddenStrengths : ["Broad skill foundation with room to specialize"],
    riskAreas: riskAreas.length ? riskAreas : ["No severe risk area detected from current resume"],
    careerLevel: resume.score >= 80 ? "Elite-ready" : resume.score >= 62 ? "Pro track" : "Builder track",
    badgeScore: clamp(
      Math.round(resume.score + traits.reduce((sum, item) => sum + item.score, 0) / traits.length / 8),
      0,
      100
    )
  };
};

const personalityHint = (trait, score) => {
  if (score >= 78) return `Strong ${trait.toLowerCase()} signal for senior narratives.`;
  if (score >= 60) return `Solid ${trait.toLowerCase()} baseline — tighten proof with metrics.`;
  return `Elevate ${trait.toLowerCase()} with one flagship story.`;
};

const selectArchetypes = (signals) => {
  const entries = Object.entries(signals).sort((a, b) => b[1] - a[1]);
  const top = entries[0][0];
  const second = entries[1][0];

  const mapTop = (key) => {
    if (key === "creative") return ARCHETYPE_LABELS.innovator;
    if (key === "execution") return ARCHETYPE_LABELS.builder;
    if (key === "analytical" || key === "adaptability") return ARCHETYPE_LABELS.strategist;
    if (key === "leadership") return ARCHETYPE_LABELS.visionary;
    return ARCHETYPE_LABELS.builder;
  };

  return {
    primary: mapTop(top),
    secondary: mapTop(second)
  };
};

module.exports = { buildCareerDna, ARCHETYPE_LABELS };
