const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    careerLevel: {
      type: String,
      enum: ["Beginner", "Skilled", "Advanced", "Elite"],
      default: "Beginner"
    },
    xp: { type: Number, default: 0 },
    badges: { type: [String], default: [] }
  },
  { timestamps: true }
);

const resumeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    originalName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    text: { type: String, required: true },
    jobDescription: { type: String, required: true },
    extractedData: { type: Schema.Types.Mixed, default: {} },
    score: { type: Number, default: 0 },
    suggestions: { type: Schema.Types.Mixed, default: [] },
    intelligence: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

const analysisHistorySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resume: { type: Schema.Types.ObjectId, ref: "Resume", required: true },
    eventType: { type: String, required: true },
    snapshot: { type: Schema.Types.Mixed, default: {} },
    score: { type: Number }
  },
  { timestamps: true }
);

const interviewSessionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resume: { type: Schema.Types.ObjectId, ref: "Resume", required: true },
    stressMode: { type: Boolean, default: false },
    sessionData: { type: Schema.Types.Mixed, default: {} },
    evaluations: { type: [Schema.Types.Mixed], default: [] }
  },
  { timestamps: true }
);

const careerDnaProfileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resume: { type: Schema.Types.ObjectId, ref: "Resume", required: true, unique: true },
    archetype: { type: String },
    profile: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

const chatMessageSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resume: { type: Schema.Types.ObjectId, ref: "Resume", required: true },
    role: { type: String, required: true },
    content: { type: String, required: true }
  },
  { timestamps: true }
);

const User = model("User", userSchema);
const Resume = model("Resume", resumeSchema);
const AnalysisHistory = model("AnalysisHistory", analysisHistorySchema);
const InterviewSession = model("InterviewSession", interviewSessionSchema);
const CareerDNAProfile = model("CareerDNAProfile", careerDnaProfileSchema);
const ChatMessage = model("ChatMessage", chatMessageSchema);

module.exports = {
  User,
  Resume,
  AnalysisHistory,
  InterviewSession,
  CareerDNAProfile,
  ChatMessage
};
