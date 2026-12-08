const express = require('express');
const fs = require('fs');
const path = require('path');
const { optionalAuth } = require('../middleware/auth');
const { saveUserQuizResult } = require('../services/storeService');

const router = express.Router();
router.use(optionalAuth);

const QUIZ_PATH = path.resolve(__dirname, '..', '..', 'data', 'quizQuestions.json');

function loadQuizData() {
  return JSON.parse(fs.readFileSync(QUIZ_PATH, 'utf-8'));
}

function resolveUserId(req) {
  return req.authUserId || req.query.userId || req.body?.userId || 'student_01';
}

router.get('/', (req, res) => {
  const data = loadQuizData();
  const publicQuestions = data.questions.map(({ correctIndex, explanation, ...q }) => q);
  res.json({
    disclaimer: data.disclaimer,
    questions: publicQuestions,
  });
});

router.post('/submit', async (req, res) => {
  try {
    const { answers = {}, acknowledgedHonesty = false } = req.body || {};
    if (!acknowledgedHonesty) {
      return res.status(400).json({
        error: 'You must acknowledge the honesty disclaimer before submitting the diagnostic quiz.',
      });
    }

    const userId = resolveUserId(req);
    const data = loadQuizData();
    const total = data.questions.length;

    let score = 0;
    const breakdown = data.questions.map((q) => {
      const selectedIndex = answers[q.id];
      const isCorrect = Number(selectedIndex) === q.correctIndex;
      if (isCorrect) score++;
      return {
        id: q.id,
        topic: q.topic,
        isCorrect,
        selectedIndex: selectedIndex ?? null,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    });

    let skillLevel = 'Beginner';
    let recommendedStartTopic = 'arrays_iteration';
    let summaryMessage =
      'Start with Basic Array Iteration to solidify Java loop fundamentals and array traversal.';

    if (score >= 5) {
      skillLevel = 'Advanced';
      recommendedStartTopic = 'recursion_basics';
      summaryMessage =
        'Strong Java & complexity foundation! You are ready for Recursion, Memoization DP, or Sliding Window optimizations.';
    } else if (score >= 3) {
      skillLevel = 'Intermediate';
      recommendedStartTopic = 'arrays_iteration';
      summaryMessage =
        'Solid core syntax! Complete Basic Array Iteration first to unlock Two-Pointer, Binary Search, and Hashing tracks.';
    }

    const updatedUser = await saveUserQuizResult(userId, {
      skillLevel,
      quizScore: score,
      quizTotal: total,
      recommendedStartTopic,
    });

    return res.json({
      score,
      total,
      skillLevel,
      recommendedStartTopic,
      summaryMessage,
      breakdown,
      user: {
        userId: updatedUser.userId,
        name: updatedUser.name,
        quizCompleted: updatedUser.quizCompleted,
        skillLevel: updatedUser.skillLevel,
        quizScore: updatedUser.quizScore,
        quizTotal: updatedUser.quizTotal,
        recommendedStartTopic: updatedUser.recommendedStartTopic,
      },
    });
  } catch (err) {
    console.error('Error in POST /api/quiz/submit:', err.message);
    return res.status(500).json({ error: 'Failed to grade diagnostic quiz.' });
  }
});

module.exports = router;
