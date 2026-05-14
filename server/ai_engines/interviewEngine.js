const { clamp, getMissingSkills, getResumeSkills, normalize, round } = require("./profileUtils");

const createInterview = (resume, options = {}) => {
  const skills = getResumeSkills(resume);
  const missing = getMissingSkills(resume);
  const stressMode = Boolean(options.stressMode);
  const focusSkills = [...skills.slice(0, 6), ...missing.slice(0, 3)];

  const questions = [
    {
      id: "q1",
      type: "opening",
      question: "Walk me through the strongest project on this resume and the measurable outcome.",
      expectedSignals: ["ownership", "impact", "technical tradeoff"]
    },
    {
      id: "hr-1",
      type: "hr",
      question:
        "Describe a time you disagreed with a teammate or stakeholder. How did you move the work forward while keeping trust?",
      expectedSignals: ["collaboration", "empathy", "resolution"]
    },
    ...focusSkills.slice(0, stressMode ? 7 : 4).map((skill, index) => ({
      id: `skill-${index + 1}`,
      type: "technical",
      question: `Give me a concrete example where you used ${skill}. What broke, and how did you fix it?`,
      expectedSignals: [skill, "debugging", "result"]
    })),
    {
      id: "pressure",
      type: "behavioral",
      question: stressMode
        ? "You have 30 seconds: why should we choose you over a stronger technical candidate?"
        : "Tell me about a time you had to learn quickly to deliver something important.",
      expectedSignals: ["adaptability", "clarity", "confidence"]
    }
  ];

  return {
    mode: stressMode ? "stress" : "standard",
    timePerQuestion: stressMode ? 30 : 120,
    questions,
    interviewerProfile: {
      style: stressMode ? "rapid-fire technical screen" : "structured hiring loop",
      scoring: ["confidence", "clarity", "technicalAccuracy", "communicationQuality", "overall"]
    }
  };
};

const evaluateAnswer = (resume, { question, answer }) => {
  const cleanAnswer = normalize(answer);
  const cleanQuestion = normalize(question);
  const skills = getResumeSkills(resume);
  const mentionedSkills = skills.filter((skill) => cleanAnswer.includes(skill));
  const expectedTerms = cleanQuestion
    .split(/[^a-z0-9+#.]+/)
    .filter((term) => term.length > 4)
    .slice(0, 8);
  const termHits = expectedTerms.filter((term) => cleanAnswer.includes(term)).length;
  const metricHits = (cleanAnswer.match(/\b\d+%?|\$|x\b/g) || []).length;
  const fillerHits = (cleanAnswer.match(/\b(um|uh|like|basically|actually)\b/g) || []).length;
  const sentenceCount = Math.max(1, cleanAnswer.split(/[.!?]+/).filter(Boolean).length);
  const wordCount = cleanAnswer.split(/\s+/).filter(Boolean).length;
  const empathyHits = ["we", "team", "together", "stakeholder", "aligned", "listened"].filter((w) =>
    cleanAnswer.includes(w)
  ).length;

  const clarity = clamp(52 + Math.min(24, sentenceCount * 4) + Math.min(18, metricHits * 6) - fillerHits * 6);
  const confidence = clamp(48 + Math.min(20, wordCount / 5) + (cleanAnswer.includes("i ") ? 8 : 0) - fillerHits * 5);
  const technicalAccuracy = clamp(45 + mentionedSkills.length * 9 + termHits * 4 + metricHits * 4);
  const communicationQuality = clamp(
    50 + Math.min(24, empathyHits * 5) + Math.min(18, sentenceCount * 2) - fillerHits * 4
  );
  const overall = round(clarity * 0.24 + confidence * 0.2 + technicalAccuracy * 0.32 + communicationQuality * 0.24);

  const interviewScore = overall;

  return {
    confidence: round(confidence),
    clarity: round(clarity),
    technicalAccuracy: round(technicalAccuracy),
    communicationQuality: round(communicationQuality),
    overall,
    interviewScore,
    detectedSignals: [...mentionedSkills.slice(0, 5), ...(metricHits ? ["measurable impact"] : [])],
    feedback: [
      metricHits ? "Good: you included measurable evidence." : "Add a number, scope, or outcome to make this credible.",
      mentionedSkills.length ? `Good technical anchors: ${mentionedSkills.slice(0, 3).join(", ")}.` : "Name the specific tools or concepts you used.",
      fillerHits ? "Reduce filler words to sound more decisive." : "Answer is direct enough for an interview loop.",
      empathyHits ? "Strong collaboration signal for HR-style prompts." : "For HR prompts, name people, tradeoffs, and how alignment was rebuilt."
    ],
    suggestedImprovements: [
      "Close with a crisp recap: situation → action → measurable result.",
      "Tie one sentence explicitly to the job’s core stack or domain.",
      stressModeHint(cleanAnswer.length < 80)
    ].filter(Boolean)
  };
};

const stressModeHint = (short) => (short ? "Stress mode rewards density: add one more concrete detail without rambling." : null);

module.exports = { createInterview, evaluateAnswer };
