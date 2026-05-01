const { ROLE_BLUEPRINTS, clamp, getResumeSkills, round, scoreSkillFit } = require("./profileUtils");

const evolveSkill = (resume, skill) => {
  const normalizedSkill = String(skill || "").toLowerCase().trim();
  const currentSkills = getResumeSkills(resume);
  const futureSkills = Array.from(new Set([...currentSkills, normalizedSkill])).filter(Boolean);

  const currentOpportunities = opportunitiesFor(currentSkills);
  const futureOpportunities = opportunitiesFor(futureSkills);
  const unlockedRoles = futureOpportunities
    .filter((future) => {
      const current = currentOpportunities.find((item) => item.role === future.role);
      return future.fit >= 60 && (!current || current.fit < 60);
    })
    .map((item) => item.role);

  const scoreLift = round(clamp((futureSkills.length - currentSkills.length) * 2.5 + roleLift(currentOpportunities, futureOpportunities), 0, 28));

  return {
    addedSkill: normalizedSkill,
    currentScore: resume.score,
    projectedScore: round(clamp(resume.score + scoreLift)),
    scoreLift,
    unlockedRoles,
    opportunities: futureOpportunities.slice(0, 4),
    recommendation:
      scoreLift > 8
        ? `${normalizedSkill} is a leverage skill for this profile. Build a project that proves it.`
        : `${normalizedSkill} adds signal, but pair it with a role-specific project for real lift.`
  };
};

const opportunitiesFor = (skills) =>
  ROLE_BLUEPRINTS.map((role) => ({
    role: role.role,
    fit: scoreSkillFit(skills, role.skills),
    missing: role.skills.filter((skill) => !skills.includes(skill)).slice(0, 3)
  })).sort((a, b) => b.fit - a.fit);

const roleLift = (before, after) => {
  const beforeAvg = before.slice(0, 3).reduce((sum, item) => sum + item.fit, 0) / 3;
  const afterAvg = after.slice(0, 3).reduce((sum, item) => sum + item.fit, 0) / 3;
  return Math.max(0, (afterAvg - beforeAvg) / 2);
};

module.exports = { evolveSkill };
