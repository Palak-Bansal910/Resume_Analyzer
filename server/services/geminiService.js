const { GoogleGenerativeAI } = require("@google/generative-ai");

const getGeminiClient = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("Missing GEMINI_API_KEY");
  }
  return new GoogleGenerativeAI(key);
};

const createPrompt = ({ system, history, userMessage }) => {
  const historyText = Array.isArray(history)
    ? history
        .map((message) => {
          const role = message.role === "assistant" ? "Assistant" : "User";
          return `${role}: ${message.content}`;
        })
        .join("\n")
    : "";

  return [system, historyText, `User: ${userMessage}`, "Assistant:"].filter(Boolean).join("\n\n");
};

const generateGeminiText = async ({
  prompt,
  temperature = 0.55,
  maxOutputTokens = 700,
  responseMimeType = "text"
}) => {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
    generationConfig: {
      temperature,
      maxOutputTokens,
      responseMimeType
    }
  });

  const result = await model.generateContent(prompt);
  const text = await result.response.text();
  return String(text || "").trim();
};

const stripJsonFence = (value) =>
  String(value || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");

const safeParseJson = (value, fallback = null) => {
  try {
    const cleaned = stripJsonFence(value);
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    const jsonText = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;
    return JSON.parse(jsonText);
  } catch (_error) {
    return fallback;
  }
};

const generateGeminiJson = async ({
  prompt,
  fallback,
  temperature = 0.25,
  maxOutputTokens = 900
}) => {
  if (!process.env.GEMINI_API_KEY) {
    return fallback;
  }

  try {
    const text = await generateGeminiText({
      prompt,
      temperature,
      maxOutputTokens,
      responseMimeType: "application/json"
    });
    return safeParseJson(text, fallback) || fallback;
  } catch (error) {
    console.warn("Gemini JSON generation failed:", error.message);
    return fallback;
  }
};

const craftAssistantAnswer = async ({ system, history, message }) => {
  const prompt = createPrompt({ system, history, userMessage: message });
  return generateGeminiText({ prompt, temperature: 0.55, maxOutputTokens: 700 });
};

module.exports = {
  craftAssistantAnswer,
  generateGeminiJson,
  generateGeminiText,
  safeParseJson,
  stripJsonFence
};
