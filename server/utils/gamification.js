const LEVEL_THRESHOLDS = [
  { level: "Beginner", minXp: 0 },
  { level: "Skilled", minXp: 200 },
  { level: "Advanced", minXp: 600 },
  { level: "Elite", minXp: 1500 }
];

const levelFromXp = (xp) => {
  let current = LEVEL_THRESHOLDS[0].level;
  for (const row of LEVEL_THRESHOLDS) {
    if (xp >= row.minXp) current = row.level;
  }
  return current;
};

const mergeBadges = (existing, additions) => {
  const base = Array.isArray(existing) ? [...existing] : [];
  for (const badge of additions) {
    if (!base.includes(badge)) base.push(badge);
  }
  return base;
};

const badgesForEvent = (event, context = {}) => {
  if (event === "signup") return ["Account created"];
  if (event === "upload") {
    const list = [];
    if (context.firstUpload) list.push("First analysis");
    if (context.score >= 80) list.push("High match");
    if (context.score >= 60 && context.score < 80) list.push("Solid alignment");
    return list;
  }
  if (event === "intelligence_refresh") return ["Deep profile"];
  return [];
};

const applyXp = ({ xp, careerLevel, badges }, delta, event, context) => {
  const nextXp = Math.max(0, xp + delta);
  const nextLevel = levelFromXp(nextXp);
  const newBadges = mergeBadges(badges, badgesForEvent(event, context));
  return {
    xp: nextXp,
    careerLevel: nextLevel,
    badges: newBadges
  };
};

module.exports = { applyXp, levelFromXp, LEVEL_THRESHOLDS };
