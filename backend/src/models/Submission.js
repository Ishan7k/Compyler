const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema(
  {
    submissionId: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    problemId: { type: String, required: true, index: true },
    problemTitle: { type: String, required: true },
    code: { type: String, required: true },
    verdict: { type: String, required: true },
    runner: { type: String, default: 'judge0' },
    timeSec: { type: Number, default: null },
    memoryKb: { type: Number, default: null },
    passedCount: { type: Number, default: 0 },
    totalCount: { type: Number, default: 0 },
    detectedPattern: { type: String, required: true },
    displayName: { type: String, default: '' },
    estimatedComplexity: { type: String, default: '' },
    masteryOutcome: { type: String, required: true },
    feedback: { type: String, default: '' },
    integrity: {
      strictMode: { type: Boolean, default: false },
      pasteAttempts: { type: Number, default: 0 },
      tabSwitches: { type: Number, default: 0 },
    },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

module.exports = mongoose.model('Submission', SubmissionSchema);
