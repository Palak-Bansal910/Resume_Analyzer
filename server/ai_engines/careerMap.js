const { ROLE_BLUEPRINTS, getResumeSkills, scoreSkillFit } = require("./profileUtils");

const buildCareerMap = (resume) => {
  const skills = getResumeSkills(resume);
  const roleNodes = ROLE_BLUEPRINTS.map((role) => ({
    id: role.role,
    type: "role",
    label: role.role,
    strength: scoreSkillFit(skills, role.skills)
  }));

  const skillNodes = skills.slice(0, 12).map((skill) => ({
    id: skill,
    type: "skill",
    label: skill,
    strength: 72
  }));

  const gapNodes = Array.from(new Set(ROLE_BLUEPRINTS.flatMap((role) => role.skills)))
    .filter((skill) => !skills.includes(skill))
    .slice(0, 8)
    .map((skill) => ({
      id: `gap-${skill}`,
      type: "gap",
      label: skill,
      strength: 38
    }));

  const edges = ROLE_BLUEPRINTS.flatMap((role) =>
    role.skills
      .filter((skill) => skills.includes(skill))
      .map((skill) => ({ source: skill, target: role.role, weight: 2 }))
  );

  return {
    nodes: [...skillNodes, ...gapNodes, ...roleNodes],
    edges,
    prompt: "Click a skill to see which roles it powers; click a role to see the missing bridge skills."
  };
};

module.exports = { buildCareerMap };
