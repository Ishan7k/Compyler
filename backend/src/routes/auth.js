const express = require('express');
const bcrypt = require('bcryptjs');
const {
  getOrCreateUser,
  findUserByEmail,
  createUser,
} = require('../services/storeService');
const { signAuthToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    userId: user.userId,
    name: user.name,
    email: user.email || null,
    role: user.role || 'student',
    quizCompleted: Boolean(user.quizCompleted),
    skillLevel: user.skillLevel || 'Unassessed',
    quizScore: user.quizScore ?? null,
    quizTotal: user.quizTotal ?? null,
    recommendedStartTopic: user.recommendedStartTopic || 'arrays_iteration',
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const userId = `stu_${Date.now().toString(36)}`;
    const user = await createUser({
      userId,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash,
    });

    const token = signAuthToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Error in POST /api/auth/register:', err.message);
    return res.status(500).json({ error: 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await findUserByEmail(email);
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signAuthToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Error in POST /api/auth/login:', err.message);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

router.post('/demo', async (req, res) => {
  try {
    const user = await getOrCreateUser('student_01');
    const token = signAuthToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Error in POST /api/auth/demo:', err.message);
    return res.status(500).json({ error: 'Demo login failed.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await getOrCreateUser(req.authUserId);
  return res.json({ user: sanitizeUser(user) });
});

module.exports = router;
