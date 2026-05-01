const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    originalName: {
      type: String,
      required: true,
      trim: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    text: {
      type: String,
      required: true
    },
    jobDescription: {
      type: String,
      required: true
    },
    extractedData: {
      resumeSkills: [String],
      jobSkills: [String],
      matchedSkills: [String],
      missingSkills: [String],
      keywords: [String],
      improvements: [String],
      tfidfScore: Number,
      skillScore: Number
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    suggestions: [String]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
