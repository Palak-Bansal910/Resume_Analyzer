const { clamp, getMissingSkills, normalize, round } = require("./profileUtils");

const rewriteLine = (resume, line) => {
  const cleanLine = String(line || "").trim();
  const missing = getMissingSkills(resume);
  const priorityKeyword = missing[0] || resume.extractedData?.keywords?.[0] || "business impact";
  const startsWithAction = /^(built|led|created|improved|reduced|increased|automated|designed|deployed)\b/i.test(cleanLine);
  const hasMetric = /\b\d+%?|\$|x\b/.test(cleanLine);

  const actionLine = startsWithAction ? cleanLine : `Delivered ${cleanLine.charAt(0).toLowerCase()}${cleanLine.slice(1)}`;
  const rewritten = `${actionLine.replace(/\.$/, "")}, highlighting ${priorityKeyword} impact, measurable outcomes, and ownership across the delivery lifecycle.`;
  const impactLift = round(clamp((startsWithAction ? 5 : 13) + (hasMetric ? 6 : 15) + (priorityKeyword ? 7 : 0), 4, 32));

  return {
    before: cleanLine,
    after: rewritten,
    impactLift,
    why: [
      startsWithAction ? "Keeps the action-led framing." : "Adds a stronger action verb.",
      hasMetric ? "Preserves measurable proof." : "Prompts a measurable outcome.",
      `Injects role keyword: ${priorityKeyword}.`
    ]
  };
};

module.exports = { rewriteLine };
