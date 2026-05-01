const fs = require("fs/promises");
const mammoth = require("mammoth");
const pdf = require("pdf-parse");

const parseResumeFile = async (file) => {
  if (!file) {
    const error = new Error("Resume file is required");
    error.statusCode = 400;
    throw error;
  }

  if (file.mimetype === "application/pdf") {
    const buffer = await fs.readFile(file.path);
    const parsed = await pdf(buffer);
    return normalizeText(parsed.text);
  }

  if (
    file.mimetype ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const parsed = await mammoth.extractRawText({ path: file.path });
    return normalizeText(parsed.value);
  }

  const error = new Error("Unsupported resume format");
  error.statusCode = 400;
  throw error;
};

const normalizeText = (value) => {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
};

module.exports = { parseResumeFile, normalizeText };
