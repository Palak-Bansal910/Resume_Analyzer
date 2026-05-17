const serializeUser = (user) => ({
  id: user._id?.toString?.() || user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  careerLevel: user.careerLevel,
  xp: user.xp,
  badges: Array.isArray(user.badges) ? user.badges : []
});

const serializeResume = (resume) => ({
  id: resume._id?.toString?.() || resume.id,
  userId: resume.user?.toString?.() || resume.userId,
  originalName: resume.originalName,
  fileUrl: resume.fileUrl,
  text: resume.text,
  jobDescription: resume.jobDescription,
  extractedData: resume.extractedData,
  score: resume.score,
  suggestions: Array.isArray(resume.suggestions) ? resume.suggestions : resume.suggestions,
  intelligence: resume.intelligence,
  createdAt: resume.createdAt,
  updatedAt: resume.updatedAt
});

module.exports = { serializeUser, serializeResume };
