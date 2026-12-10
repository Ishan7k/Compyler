const fs = require('fs');
const path = require('path');

const PATTERN_READABLE = {
  BASIC_ARRAY_ITERATION: 'Basic Array Iteration',
  BRUTE_FORCE_NESTED_LOOP: 'Brute Force Nested Loop',
  PREFIX_SUM: 'Prefix Sum',
  TWO_POINTER_CONVERGING: 'Two-Pointer Converging',
  SLIDING_WINDOW: 'Sliding Window',
  BINARY_SEARCH: 'Binary Search',
  HASH_LOOKUP_SINGLE_PASS: 'Single-Pass Hash Lookup',
  STACK_LINEAR: 'Stack Linear Traversal',
  GREEDY_SORTING: 'Sorting & Greedy',
  RECURSION_DIRECT: 'Direct Recursion',
  BACKTRACKING: 'Backtracking',
  MEMOIZATION_DP: 'Memoization (Top-Down DP)',
  TABULATION_DP: 'Tabulation (Bottom-Up DP)',
};

function formatCanonicalReadable(label) {
  if (!label) return 'Optimal Pattern';
  const parts = String(label).trim().match(/^([A-Z0-9_]+)(?:\s+(\(.*\)))?$/);
  if (!parts) return label;
  const name = PATTERN_READABLE[parts[1]] || parts[1];
  return parts[2] ? `${name} ${parts[2]}` : name;
}

const DEFAULT_DAG_PATH = path.resolve(__dirname, '..', 'dag_definition.json');

/**
 * Loads the curriculum prerequisite DAG from JSON.
 */
function loadDagDefinition(dagPath = DEFAULT_DAG_PATH) {
  const raw = fs.readFileSync(dagPath, 'utf-8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.curriculumDAG)) {
    throw new Error('Invalid dag_definition.json: missing curriculumDAG array.');
  }
  return parsed.curriculumDAG;
}

/**
 * Extracts the base pattern key from a canonical pattern label
 * e.g., "TWO_POINTER_CONVERGING (O(n))" -> "TWO_POINTER_CONVERGING"
 */
function extractPatternKey(canonicalLabel) {
  if (!canonicalLabel) return '';
  return String(canonicalLabel).split(/\s+/)[0].trim();
}

/**
 * Computes the status of each node in the DAG for a given user mastery map.
 * Status values: MASTERED | NEEDS_OPTIMIZATION | UNLOCKED | LOCKED
 */
function getDagStatus(dagNodes, userMastery = {}) {
  const statusMap = {};

  for (const node of dagNodes) {
    const record = userMastery[node.id];
    if (record && record.status === 'MASTERED') {
      statusMap[node.id] = 'MASTERED';
    } else if (record && record.status === 'NEEDS_OPTIMIZATION') {
      statusMap[node.id] = 'NEEDS_OPTIMIZATION';
    }
  }

  return dagNodes.map((node) => {
    let status = statusMap[node.id];
    const unmetPrerequisites = node.prerequisites.filter(
      (preId) => statusMap[preId] !== 'MASTERED'
    );

    if (!status) {
      status = unmetPrerequisites.length === 0 ? 'UNLOCKED' : 'LOCKED';
    }

    return {
      ...node,
      status,
      unmetPrerequisites,
      record: userMastery[node.id] || null,
    };
  });
}

/**
 * Recommends the next topic(s) to practice based on current DAG state.
 */
function getRecommendations(dagWithStatus) {
  const needsOptimization = dagWithStatus.filter((n) => n.status === 'NEEDS_OPTIMIZATION');
  const unlocked = dagWithStatus.filter((n) => n.status === 'UNLOCKED');

  if (needsOptimization.length > 0) {
    return {
      priorityTopic: needsOptimization[0],
      reason: `Optimize your suboptimal solution in "${needsOptimization[0].name}" before advancing.`,
      unlockedTopics: unlocked.map((n) => n.id),
    };
  }

  if (unlocked.length > 0) {
    return {
      priorityTopic: unlocked[0],
      reason: `All prerequisites met — ready to tackle "${unlocked[0].name}".`,
      unlockedTopics: unlocked.map((n) => n.id),
    };
  }

  return {
    priorityTopic: null,
    reason: 'All topics in the current curriculum DAG are mastered!',
    unlockedTopics: [],
  };
}

/**
 * Evaluates a submission's AST analysis against a problem and updates user mastery state.
 */
function evaluateSubmission({ analysis, problem, verdict = 'AC', userMastery = {}, dagNodes }) {
  const nodes = dagNodes || loadDagDefinition();
  const updatedMastery = { ...userMastery };

  const optimalKey = extractPatternKey(problem?.canonicalPatterns?.optimal);
  const suboptimalKey = extractPatternKey(problem?.canonicalPatterns?.suboptimal);

  let masteryOutcome = 'UNCLASSIFIED';
  let feedback = '';
  let targetDagNodeId = analysis.dagNodeId;

  if (verdict !== 'AC') {
    masteryOutcome = 'FAILED_FUNCTIONAL';
    feedback = `Functional verdict is ${verdict}. Fix correctness before pattern mastery is awarded (detected ${analysis.displayName}).`;
  } else if (analysis.patternId === optimalKey) {
    masteryOutcome = 'OPTIMAL';
    feedback = `Optimal solution! Detected ${analysis.displayName} (${analysis.estimatedComplexity}), matching the target pattern.`;
    if (targetDagNodeId) {
      updatedMastery[targetDagNodeId] = {
        status: 'MASTERED',
        bestPattern: analysis.patternId,
        lastProblemId: problem.problemId,
      };
    }
  } else if (analysis.patternId === suboptimalKey) {
    masteryOutcome = 'SUBOPTIMAL';
    feedback = `Accepted functionally, but detected ${analysis.displayName} (${analysis.estimatedComplexity}). Try refactoring toward ${formatCanonicalReadable(problem.canonicalPatterns?.optimal)} to master the optimal concept.`;
    // Mark the target optimal concept (if inferred from optimal pattern) or current node as needing optimization
    const inferredTargetNode = inferDagNodeFromPattern(optimalKey) || targetDagNodeId;
    if (inferredTargetNode && updatedMastery[inferredTargetNode]?.status !== 'MASTERED') {
      updatedMastery[inferredTargetNode] = {
        status: 'NEEDS_OPTIMIZATION',
        bestPattern: analysis.patternId,
        lastProblemId: problem.problemId,
      };
    }
  } else {
    masteryOutcome = 'ACCEPTED_ALTERNATIVE';
    feedback = `Accepted with ${analysis.displayName} (${analysis.estimatedComplexity}). Target optimal pattern: ${formatCanonicalReadable(problem.canonicalPatterns?.optimal)}.`;
    if (targetDagNodeId && !updatedMastery[targetDagNodeId]) {
      updatedMastery[targetDagNodeId] = {
        status: 'MASTERED',
        bestPattern: analysis.patternId,
        lastProblemId: problem.problemId,
      };
    }
  }

  const dagStatus = getDagStatus(nodes, updatedMastery);
  const recommendation = getRecommendations(dagStatus);

  return {
    verdict,
    masteryOutcome,
    feedback,
    detectedPattern: analysis.patternId,
    estimatedComplexity: analysis.estimatedComplexity,
    evidence: analysis.evidence,
    updatedMastery,
    dagStatus,
    recommendation,
  };
}

function inferDagNodeFromPattern(patternKey) {
  const map = {
    BASIC_ARRAY_ITERATION: 'arrays_iteration',
    BRUTE_FORCE_NESTED_LOOP: 'arrays_iteration',
    PREFIX_SUM: 'prefix_sum',
    TWO_POINTER_CONVERGING: 'two_pointers',
    SLIDING_WINDOW: 'sliding_window',
    BINARY_SEARCH: 'binary_search',
    HASH_LOOKUP_SINGLE_PASS: 'hash_lookup',
    STACK_LINEAR: 'stack_basics',
    GREEDY_SORTING: 'greedy_sorting',
    RECURSION_DIRECT: 'recursion_basics',
    BACKTRACKING: 'backtracking',
    MEMOIZATION_DP: 'memoization_dp',
    TABULATION_DP: 'tabulation_dp',
  };
  return map[patternKey] || null;
}

module.exports = {
  loadDagDefinition,
  getDagStatus,
  getRecommendations,
  evaluateSubmission,
};
