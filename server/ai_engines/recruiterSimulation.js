const { getResumeSkills, normalize } = require("./profileUtils");

const simulateRecruiterScan = (resume) => {
  const skills = getResumeSkills(resume);
  const rawLines = String(resume.text || "")
    .split(/[\n.]+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 24)
    .slice(0, 40);

  const scored = rawLines.map((line) => ({
    line,
    attentionScore: attentionScore(line, skills),
    reason: reasonFor(line, skills)
  }));

  const noticed = [...scored].sort((a, b) => b.attentionScore - a.attentionScore).slice(0, 5);

  const ignored = rawLines
    .filter((line) => !noticed.some((item) => item.line === line))
    .slice(-5)
    .map((line) => ({
      line,
      reason: "Low specificity during a 6-second scan"
    }));

  const attentionScoreAvg =
    noticed.reduce((sum, n) => sum + n.attentionScore, 0) / Math.max(1, noticed.length);
  const readabilityScore = scoreReadability(resume.text);

  return {
    scanDurationSeconds: 6,
    attentionScore: Math.round(attentionScoreAvg),
    resumeReadabilityScore: readabilityScore,
    heatmap: scored.slice(0, 24).map((row) => ({
      line: row.line.slice(0, 120),
      intensity: Math.round(row.attentionScore)
    })),
    firstImpression:
      noticed[0]?.attentionScore >= 75
        ? "Strong first screen: credible signals surface quickly."
        : "Weak first screen: strongest proof is not visible fast enough.",
    noticed,
    ignored
  };
};

const attentionScore = (line, skills) => {
  const text = normalize(line);
  const skillHits = skills.filter((skill) => text.includes(skill)).length;
  const metricHits = (text.match(/\b\d+%?|\$|x\b/g) || []).length;
  const actionHits = ["built", "led", "deployed", "improved", "reduced", "created"].filter((word) =>
    text.includes(word)
  ).length;
  return Math.min(100, 35 + skillHits * 10 + metricHits * 12 + actionHits * 9);
};

const reasonFor = (line, skills) => {
  const text = normalize(line);
  const visibleSkills = skills.filter((skill) => text.includes(skill)).slice(0, 3);
  if (visibleSkills.length) return `Visible signal: ${visibleSkills.join(", ")}`;
  if (/\b\d+%?|\$|x\b/.test(text)) return "Metric attracts recruiter attention";
  return "Action language creates quick credibility";
};

const scoreReadability = (text) => {
  const t = String(text || "");
  const avgLine =
    t.split(/\n/).reduce((sum, line) => sum + line.trim().length, 0) / Math.max(1, t.split(/\n/).length);
  const bullets = (t.match(/^[•\-*]\s/gm) || []).length;
  return Math.min(100, Math.round(42 + Math.min(28, bullets * 3) + (avgLine < 120 ? 22 : 10)));
};

module.exports = { simulateRecruiterScan };
