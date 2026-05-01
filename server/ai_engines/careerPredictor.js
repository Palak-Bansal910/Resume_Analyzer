const {
  ROLE_BLUEPRINTS,
  clamp,
  estimateSeniority,
  getResumeSkills,
  round,
  scoreSkillFit
} = require("./profileUtils");

const predictCareer = (resume) => {
  const skills = getResumeSkills(resume);
  const seniority = estimateSeniority(resume);

  const roles = ROLE_BLUEPRINTS.map((blueprint) => {
    const fit = scoreSkillFit(skills, blueprint.skills);
    const missingSkills = blueprint.skills.filter((skill) => !skills.includes(skill));
    const salaryStart = Math.round(blueprint.baseSalary + (fit / 100) * 22000);
    const salaryMid = Math.round((blueprint.baseSalary + blueprint.ceiling) / 2 + (fit - 50) * 450);
    const salaryElite = Math.round(blueprint.ceiling + Math.max(0, fit - 80) * 700);

    return {
      role: blueprint.role,
      fit,
      seniority,
      salaryTrajectory: [
        { stage: "Now", salary: salaryStart },
        { stage: "12 months", salary: salaryMid },
        { stage: "Elite track", salary: salaryElite }
      ],
      nextSkills: missingSkills.slice(0, 4),
      narrative: buildNarrative(blueprint.role, fit, missingSkills)
    };
  }).sort((a, b) => b.fit - a.fit);

  const aiRiskScore = clamp(
    68 - skills.length * 2 + (skills.includes("ai") ? -14 : 8) + (skills.includes("communication") ? -8 : 6)
  );

  return {
    roles,
    careerRiskScore: aiRiskScore,
    riskInterpretation:
      aiRiskScore > 65
        ? "High automation exposure. Build proof of judgment, product context, and AI workflow skills."
        : aiRiskScore > 40
          ? "Moderate risk. You can reduce it quickly by pairing technical skills with domain outcomes."
          : "Low risk. Your profile shows adaptive, high-leverage skills."
  };
};

const buildNarrative = (role, fit, missingSkills) => {
  if (fit >= 80) return `${role} is a near-term move. Your resume already carries the core signals.`;
  if (fit >= 55) return `${role} is reachable with a targeted portfolio project and ${missingSkills[0] || "one sharper proof point"}.`;
  return `${role} is a stretch path. Treat it as a 6-month skill compounding track.`;
};

module.exports = { predictCareer };
