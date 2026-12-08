const express = require('express');
const {
  analyzeJavaCode,
  loadDagDefinition,
  getDagStatus,
  getRecommendations,
  evaluateSubmission,
  generateDetailedReview,
} = require('../../../analyzer/src');
const { isMongoConnected } = require('../config/db');
const { optionalAuth } = require('../middleware/auth');
const { getAllProblems, getProblemById } = require('../services/problemService');
const { executeJavaSubmission } = require('../services/judge0Service');
const {
  getOrCreateUser,
  updateUserMastery,
  addSubmission,
  getSubmissions,
  resetUser,
} = require('../services/storeService');

const router = express.Router();
router.use(optionalAuth);

function resolveUserId(req) {
  return req.authUserId || req.query.userId || req.body?.userId || 'student_01';
}

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'compyler-backend',
    database: isMongoConnected() ? 'mongodb' : 'json-fallback',
    executionMode: process.env.EXECUTION_MODE || 'judge0',
    judge0BaseUrl: process.env.JUDGE0_BASE_URL || 'https://ce.judge0.com',
  });
});

router.get('/problems', (req, res) => {
  const problems = getAllProblems();
  res.json({ problems });
});

router.get('/problems/:problemId', (req, res) => {
  const problem = getProblemById(req.params.problemId);
  if (!problem) {
    return res.status(404).json({ error: `Problem '${req.params.problemId}' not found.` });
  }
  return res.json({ problem });
});

router.get('/dag', async (req, res) => {
  try {
    const userId = resolveUserId(req);
    const user = await getOrCreateUser(userId);
    const dagNodes = loadDagDefinition();
    const dagStatus = getDagStatus(dagNodes, user.mastery);
    const recommendation = getRecommendations(dagStatus);

    res.json({
      user: { userId: user.userId, name: user.name },
      dagStatus,
      recommendation,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/submissions', async (req, res) => {
  try {
    const userId = resolveUserId(req);
    const problemId = req.query.problemId || null;
    const submissions = await getSubmissions(userId, problemId);
    res.json({ submissions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/user/reset', async (req, res) => {
  try {
    const userId = resolveUserId(req);
    const user = await resetUser(userId);
    const dagNodes = loadDagDefinition();
    const dagStatus = getDagStatus(dagNodes, user.mastery);
    const recommendation = getRecommendations(dagStatus);

    res.json({
      message: `Reset mastery and submissions for ${userId}.`,
      user: { userId: user.userId, name: user.name },
      dagStatus,
      recommendation,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/run', async (req, res) => {
  try {
    const { problemId, code } = req.body || {};
    if (!problemId || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'problemId and non-empty code are required.' });
    }

    const problem = getProblemById(problemId);
    if (!problem) {
      return res.status(404).json({ error: `Problem '${problemId}' not found.` });
    }

    const functional = await executeJavaSubmission({
      studentCode: code,
      problem,
      testCases: problem.testCases,
    });

    return res.json({ problemId, functional });
  } catch (err) {
    console.error('Error in POST /api/run:', err.message);
    return res.status(502).json({
      error: 'Code execution runner failed.',
      details: err.response?.data || err.message,
    });
  }
});

router.post('/submit', async (req, res) => {
  try {
    const { problemId, code, integrity: rawIntegrity } = req.body || {};
    const userId = resolveUserId(req);
    if (!problemId || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'problemId and non-empty code are required.' });
    }

    const integrity = {
      strictMode: Boolean(rawIntegrity?.strictMode),
      pasteAttempts: Math.max(0, Number(rawIntegrity?.pasteAttempts || 0)),
      tabSwitches: Math.max(0, Number(rawIntegrity?.tabSwitches || 0)),
    };

    const problem = getProblemById(problemId);
    if (!problem) {
      return res.status(404).json({ error: `Problem '${problemId}' not found.` });
    }

    const user = await getOrCreateUser(userId);
    const dagNodes = loadDagDefinition();

    // Dual-Pipeline Execution: Functional sandbox + Structural AST analysis simultaneously
    const [functional, structural] = await Promise.all([
      executeJavaSubmission({
        studentCode: code,
        problem,
        testCases: problem.testCases,
      }),
      Promise.resolve().then(() => analyzeJavaCode(code)),
    ]);

    const evaluation = evaluateSubmission({
      analysis: structural,
      problem,
      verdict: functional.verdict,
      userMastery: user.mastery,
      dagNodes,
    });

    const detailedReview = generateDetailedReview({
      analysis: structural,
      problem,
      verdict: functional.verdict,
      masteryOutcome: evaluation.masteryOutcome,
      dagStatus: evaluation.dagStatus,
    });

    await updateUserMastery(userId, evaluation.updatedMastery);

    const submissionRecord = {
      submissionId: `sub_${Date.now()}`,
      userId,
      problemId,
      problemTitle: problem.title,
      submittedAt: new Date().toISOString(),
      code,
      verdict: functional.verdict,
      runner: functional.runner,
      timeSec: functional.timeSec,
      memoryKb: functional.memoryKb,
      passedCount: functional.passedCount,
      totalCount: functional.totalCount,
      detectedPattern: structural.patternId,
      displayName: structural.displayName,
      estimatedComplexity: structural.estimatedComplexity,
      masteryOutcome: evaluation.masteryOutcome,
      feedback: evaluation.feedback,
      integrity,
    };

    await addSubmission(submissionRecord);

    return res.json({
      submissionId: submissionRecord.submissionId,
      userId,
      problemId,
      functional,
      structural: {
        patternId: structural.patternId,
        displayName: structural.displayName,
        estimatedComplexity: structural.estimatedComplexity,
        dagNodeId: structural.dagNodeId,
        primaryMethod: structural.primaryMethod,
        hasSyntaxErrors: structural.hasSyntaxErrors,
        signals: structural.signals,
        evidence: structural.evidence,
      },
      mastery: {
        outcome: evaluation.masteryOutcome,
        feedback: evaluation.feedback,
        dagStatus: evaluation.dagStatus,
        recommendation: evaluation.recommendation,
      },
      detailedReview,
      integrity,
    });
  } catch (err) {
    console.error('Error in POST /api/submit:', err.message);
    return res.status(502).json({
      error: 'Dual-pipeline submission failed.',
      details: err.response?.data || err.message,
    });
  }
});

module.exports = router;
