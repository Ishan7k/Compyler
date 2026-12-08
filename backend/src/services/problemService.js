const fs = require('fs');
const path = require('path');

const PROBLEMS_PATH = path.resolve(__dirname, '..', '..', 'data', 'problems.json');

function getAllProblems() {
  const raw = fs.readFileSync(PROBLEMS_PATH, 'utf-8');
  return JSON.parse(raw);
}

function getProblemById(problemId) {
  const problems = getAllProblems();
  return problems.find((p) => p.problemId === problemId) || null;
}

module.exports = {
  getAllProblems,
  getProblemById,
};
