const { analyzeJavaCode } = require('./astAnalyzer');
const {
  loadDagDefinition,
  getDagStatus,
  getRecommendations,
  evaluateSubmission,
} = require('./dagEngine');
const { generateDetailedReview } = require('./reviewGenerator');

module.exports = {
  analyzeJavaCode,
  loadDagDefinition,
  getDagStatus,
  getRecommendations,
  evaluateSubmission,
  generateDetailedReview,
};
