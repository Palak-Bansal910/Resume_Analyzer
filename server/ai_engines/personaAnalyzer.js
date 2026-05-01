const { clamp, getMissingSkills, getResumeSkills, normalize, round } = require("./profileUtils");

const analyzePersonas = (resume) => {
  const skills = getResumeSkills(resume);
  const missing = getMissingSkills(resume);
  const text = normalize(resume.text);

  return [
    {
      persona: "HR Manager",
      score: personaScore(resume.score, text, ["communication", "teamwork", "project management"], skills, 4),
      feedback: [
        "I look for a clear role fit in the first screen.",
        missing.length ? `Your headline should echo ${missing[0]} if it is truthful.` : "The role keywords are easy to find.",
        text.includes("summary") ? "Summary section helps scanning." : "Add a compact summary with target role language."
      ]
    },
    {
      persona: "Technical Lead",
      score: personaScore(resume.score, text, ["testing", "api", "security", "algorithms"], skills, -2),
      feedback: [
        "I want proof that you can make engineering tradeoffs.",
        skills.includes("testing") ? "Testing signal is useful." : "Add testing depth or reliability examples.",
        "Show system constraints, scale, latency, quality, or failure modes in project bullets."
      ]
    },
    {
      persona: "Startup Founder",
      score: personaScore(resume.score, text, ["react", "nodejs", "ai", "api"], skills, 2),
      feedback: [
        "I scan for speed, ownership, and product judgment.",
        text.includes("deployed") || text.includes("launched")
          ? "Shipping signal stands out."
          : "Add one shipped/demo/live-product proof point.",
        "Connect technical work to user, revenue, time, or growth outcomes."
      ]
    }
  ];
};

const personaScore = (base, text, preferredSkills, skills, bias) => {
  const hits = preferredSkills.filter((skill) => skills.includes(skill)).length;
  const proof = ["led", "built", "deployed", "improved", "owned"].filter((word) => text.includes(word)).length;
  return round(clamp(base + hits * 4 + proof * 2 + bias - 8));
};

module.exports = { analyzePersonas };
