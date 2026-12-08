const mongoose = require('mongoose');

const MasteryRecordSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['MASTERED', 'NEEDS_OPTIMIZATION', 'IN_PROGRESS'],
      required: true,
    },
    bestPattern: { type: String, default: null },
    lastProblemId: { type: String, default: null },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: null },
    role: { type: String, default: 'student' },
    quizCompleted: { type: Boolean, default: false },
    skillLevel: {
      type: String,
      enum: ['Unassessed', 'Beginner', 'Intermediate', 'Advanced'],
      default: 'Unassessed',
    },
    quizScore: { type: Number, default: null },
    quizTotal: { type: Number, default: null },
    recommendedStartTopic: { type: String, default: 'arrays_iteration' },
    mastery: {
      type: Map,
      of: MasteryRecordSchema,
      default: {},
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
