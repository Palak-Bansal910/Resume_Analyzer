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

const generateGeminiText = async ({ prompt, temperature = 0.55, maxOutputTokens = 700 }) => {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
    generationConfig: {
      temperature,
      maxOutputTokens,
      responseMimeType: "text"
    }
  });

  const result = await model.generateContent(prompt);
  const text = await result.response.text();
  return String(text || "").trim();
};

const craftAssistantAnswer = async ({ system, history, message }) => {
  const prompt = createPrompt({ system, history, userMessage: message });
  return generateGeminiText({ prompt, temperature: 0.55, maxOutputTokens: 700 });
};

module.exports = {
  craftAssistantAnswer,
  generateGeminiText
};
