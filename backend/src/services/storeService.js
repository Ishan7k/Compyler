const fs = require('fs');
const path = require('path');
const { isMongoConnected } = require('../config/db');
const User = require('../models/User');
const Submission = require('../models/Submission');

const STORE_PATH = path.resolve(__dirname, '..', '..', 'data', 'store.json');

function readStore() {
  if (!fs.existsSync(STORE_PATH)) {
    const initial = {
      users: {
        student_01: {
          userId: 'student_01',
          name: 'Demo Student',
          email: 'demo@compyler.dev',
          quizCompleted: false,
          skillLevel: 'Unassessed',
          quizScore: null,
          quizTotal: null,
          recommendedStartTopic: 'arrays_iteration',
          mastery: {},
        },
      },
      submissions: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8'));
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function serializeMongoUser(doc) {
  if (!doc) return null;
  const masteryObj =
    doc.mastery instanceof Map
      ? Object.fromEntries(doc.mastery.entries())
      : doc.mastery || {};
  return {
    userId: doc.userId,
    name: doc.name,
    email: doc.email || null,
    passwordHash: doc.passwordHash || null,
    role: doc.role || 'student',
    quizCompleted: Boolean(doc.quizCompleted),
    skillLevel: doc.skillLevel || 'Unassessed',
    quizScore: doc.quizScore ?? null,
    quizTotal: doc.quizTotal ?? null,
    recommendedStartTopic: doc.recommendedStartTopic || 'arrays_iteration',
    mastery: masteryObj,
  };
}

function normalizeJsonUser(u) {
  return {
    ...u,
    quizCompleted: Boolean(u.quizCompleted),
    skillLevel: u.skillLevel || 'Unassessed',
    quizScore: u.quizScore ?? null,
    quizTotal: u.quizTotal ?? null,
    recommendedStartTopic: u.recommendedStartTopic || 'arrays_iteration',
    mastery: u.mastery || {},
  };
}

async function getOrCreateUser(userId = 'student_01') {
  if (isMongoConnected()) {
    let doc = await User.findOne({ userId });
    if (!doc) {
      doc = await User.create({
        userId,
        name: userId === 'student_01' ? 'Demo Student' : userId,
        email: userId === 'student_01' ? 'demo@compyler.dev' : undefined,
        mastery: {},
      });
    }
    return serializeMongoUser(doc);
  }

  const store = readStore();
  if (!store.users[userId]) {
    store.users[userId] = {
      userId,
      name: userId === 'student_01' ? 'Demo Student' : userId,
      email: userId === 'student_01' ? 'demo@compyler.dev' : null,
      passwordHash: null,
      quizCompleted: false,
      skillLevel: 'Unassessed',
      quizScore: null,
      quizTotal: null,
      recommendedStartTopic: 'arrays_iteration',
      mastery: {},
    };
    writeStore(store);
  }
  return normalizeJsonUser(store.users[userId]);
}

async function findUserByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return null;

  if (isMongoConnected()) {
    const doc = await User.findOne({ email: normalized });
    return serializeMongoUser(doc);
  }

  const store = readStore();
  const found = Object.values(store.users).find(
    (u) => u.email && u.email.toLowerCase() === normalized
  );
  return found ? normalizeJsonUser(found) : null;
}

async function createUser({ userId, name, email, passwordHash }) {
  const normalizedEmail = String(email).trim().toLowerCase();

  if (isMongoConnected()) {
    const doc = await User.create({
      userId,
      name,
      email: normalizedEmail,
      passwordHash,
      mastery: {},
    });
    return serializeMongoUser(doc);
  }

  const store = readStore();
  const userObj = {
    userId,
    name,
    email: normalizedEmail,
    passwordHash,
    role: 'student',
    quizCompleted: false,
    skillLevel: 'Unassessed',
    quizScore: null,
    quizTotal: null,
    recommendedStartTopic: 'arrays_iteration',
    mastery: {},
  };
  store.users[userId] = userObj;
  writeStore(store);
  return userObj;
}

async function updateUserMastery(userId, updatedMastery) {
  if (isMongoConnected()) {
    const doc = await User.findOneAndUpdate(
      { userId },
      { $set: { mastery: updatedMastery } },
      { new: true, upsert: true }
    );
    return serializeMongoUser(doc);
  }

  const store = readStore();
  if (!store.users[userId]) {
    store.users[userId] = { userId, name: userId, mastery: {} };
  }
  store.users[userId].mastery = updatedMastery;
  writeStore(store);
  return normalizeJsonUser(store.users[userId]);
}

async function saveUserQuizResult(userId, { skillLevel, quizScore, quizTotal, recommendedStartTopic }) {
  if (isMongoConnected()) {
    const doc = await User.findOneAndUpdate(
      { userId },
      {
        $set: {
          quizCompleted: true,
          skillLevel,
          quizScore,
          quizTotal,
          recommendedStartTopic,
        },
      },
      { new: true, upsert: true }
    );
    return serializeMongoUser(doc);
  }

  const store = readStore();
  if (!store.users[userId]) {
    store.users[userId] = { userId, name: userId, mastery: {} };
  }
  store.users[userId] = {
    ...store.users[userId],
    quizCompleted: true,
    skillLevel,
    quizScore,
    quizTotal,
    recommendedStartTopic,
  };
  writeStore(store);
  return normalizeJsonUser(store.users[userId]);
}

async function addSubmission(submissionRecord) {
  if (isMongoConnected()) {
    const doc = await Submission.create(submissionRecord);
    return doc.toObject();
  }

  const store = readStore();
  store.submissions.unshift(submissionRecord);
  if (store.submissions.length > 100) {
    store.submissions = store.submissions.slice(0, 100);
  }
  writeStore(store);
  return submissionRecord;
}

async function getSubmissions(userId = 'student_01', problemId = null) {
  if (isMongoConnected()) {
    const query = { userId };
    if (problemId) query.problemId = problemId;
    return Submission.find(query).sort({ submittedAt: -1 }).limit(50).lean();
  }

  const store = readStore();
  return store.submissions.filter((s) => {
    if (s.userId !== userId) return false;
    if (problemId && s.problemId !== problemId) return false;
    return true;
  });
}

async function resetUser(userId = 'student_01') {
  if (isMongoConnected()) {
    await Submission.deleteMany({ userId });
    const doc = await User.findOneAndUpdate(
      { userId },
      {
        $set: {
          mastery: {},
          quizCompleted: false,
          skillLevel: 'Unassessed',
          quizScore: null,
          quizTotal: null,
          recommendedStartTopic: 'arrays_iteration',
        },
      },
      { new: true, upsert: true }
    );
    return serializeMongoUser(doc);
  }

  const store = readStore();
  const existing = store.users[userId] || {};
  store.users[userId] = {
    ...existing,
    userId,
    name: existing.name || (userId === 'student_01' ? 'Demo Student' : userId),
    quizCompleted: false,
    skillLevel: 'Unassessed',
    quizScore: null,
    quizTotal: null,
    recommendedStartTopic: 'arrays_iteration',
    mastery: {},
  };
  store.submissions = store.submissions.filter((s) => s.userId !== userId);
  writeStore(store);
  return normalizeJsonUser(store.users[userId]);
}

module.exports = {
  getOrCreateUser,
  findUserByEmail,
  createUser,
  updateUserMastery,
  saveUserQuizResult,
  addSubmission,
  getSubmissions,
  resetUser,
};
