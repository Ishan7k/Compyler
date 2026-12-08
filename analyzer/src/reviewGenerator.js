/**
 * Extracts the base pattern key from a canonical pattern label.
 */
function extractPatternKey(label) {
  if (!label) return '';
  return String(label).split(/\s+/)[0].trim();
}

/**
 * Generates concrete, pattern-aware refactoring guidance based on AST pattern & problem target.
 */
function buildImprovementTips({ analysis, problem, verdict, masteryOutcome }) {
  const tips = [];
  const optimalLabel = problem?.canonicalPatterns?.optimal || '';
  const optimalKey = extractPatternKey(optimalLabel);
  const patternId = analysis?.patternId || 'UNKNOWN';
  const signals = analysis?.signals || {};

  if (verdict !== 'AC') {
    if (verdict === 'CE') {
      tips.push('Resolve the Java compilation error first (check missing semicolons, return types, or imports).');
    } else if (verdict === 'TLE') {
      tips.push('Your code exceeded the 2.0s time limit—check for infinite loops or reduce time complexity.');
    } else if (verdict === 'RE') {
      tips.push('A runtime exception occurred—guard array bounds (`nums.length`), empty inputs, and null checks.');
    } else {
      tips.push('One or more test cases failed—trace edge cases (negative numbers, single-element arrays, duplicates).');
    }
    if (optimalLabel) {
      tips.push(`Once functionally passing, aim for the target pattern: ${optimalLabel}.`);
    }
    return tips;
  }

  if (masteryOutcome === 'OPTIMAL') {
    tips.push(`Great job—your solution matches the target optimal strategy (${optimalLabel || patternId}).`);
    if (signals.usesSort) {
      tips.push('Note: `Arrays.sort()` takes O(n log n) time. If the input is unsorted and O(n) strict time is needed, a HashMap/HashSet trades O(n) extra space for O(n) time.');
    } else if (signals.usesHashMap || signals.usesHashSet) {
      tips.push('Space trade-off check: Hash-based lookup achieves O(n) time using O(n) auxiliary memory.');
    } else if (patternId === 'MEMOIZATION_DP') {
      tips.push('Next level: you can also try converting this top-down memoized recursion into a bottom-up iterative DP table to eliminate recursion stack overhead.');
    } else {
      tips.push('Double-check boundary conditions (empty/single-element inputs, integer overflow) to keep this production-ready.');
    }
    return tips;
  }

  // Suboptimal or Alternative Accepted guidance
  if (patternId === 'BRUTE_FORCE_NESTED_LOOP') {
    tips.push(`Your nested loop runs in ${analysis.estimatedComplexity}, which can time out on larger inputs.`);
    if (optimalKey === 'TWO_POINTER_CONVERGING') {
      tips.push('Sort the array (`Arrays.sort(nums)`) and converge `left = 0` and `right = n - 1` inside a single `while (left < right)` loop.');
    } else if (optimalKey === 'SLIDING_WINDOW') {
      tips.push('Maintain a running window sum with a single outer `right` loop and shrink an outer-scoped `left` pointer in an inner `while` loop.');
    } else if (optimalKey === 'HASH_LOOKUP_SINGLE_PASS') {
      tips.push('Store visited values in a `HashSet` or `HashMap` during a single pass to replace the inner loop with O(1) lookup.');
    } else if (optimalKey === 'STACK_LINEAR') {
      tips.push('Use an `ArrayDeque` or `Stack` to match pairs in a single O(n) pass instead of repeated scanning.');
    } else if (optimalKey === 'PREFIX_SUM') {
      tips.push('Accumulate running sums in one pass (`prefix[i] = prefix[i - 1] + nums[i]`) to drop from O(n^2) to O(n).');
    } else if (optimalKey === 'GREEDY_SORTING') {
      tips.push('Sort both arrays first (`Arrays.sort`), then greedily match elements in a single O(n) scan.');
    } else if (optimalKey === 'BACKTRACKING') {
      tips.push('Use recursive backtracking with a `start` index to explore valid combinations cleanly.');
    }
  } else if (patternId === 'BASIC_ARRAY_ITERATION' && optimalKey === 'BINARY_SEARCH') {
    tips.push('Linear scanning takes O(n). Because the array is sorted, maintain `low` and `high` bounds and halve the search space via `mid = low + (high - low) / 2` for O(log n).');
  } else if (patternId === 'RECURSION_DIRECT' && optimalKey === 'MEMOIZATION_DP') {
    tips.push('Naive recursion recomputes overlapping states in exponential O(2^n) time. Cache computed states in `memo[n]` before recursing to drop time complexity to O(n).');
  } else if (patternId === 'RECURSION_DIRECT' && optimalKey === 'TABULATION_DP') {
    tips.push('Convert recursive calls into an iterative `dp[]` table (`dp[i] = Math.max(dp[i-1], dp[i-2] + nums[i])`) for O(n) time without recursion overhead.');
  } else {
    tips.push(`Your solution passed with ${analysis.displayName} (${analysis.estimatedComplexity}). Compare it against the canonical target: ${optimalLabel}.`);
  }

  return tips;
}

/**
 * Generates a deterministic, structured 3-section Detailed Code Review
 * from AST signals, functional verdict, problem metadata, and DAG progress.
 */
function generateDetailedReview({
  analysis,
  problem,
  verdict,
  masteryOutcome,
  dagStatus = [],
}) {
  const signals = analysis?.signals || {};
  const optimalTarget = problem?.canonicalPatterns?.optimal || 'Optimal Pattern';
  const suboptimalTarget = problem?.canonicalPatterns?.suboptimal || 'Suboptimal Pattern';

  const masteredCount = dagStatus.filter((n) => n.status === 'MASTERED').length;
  const totalCount = dagStatus.length || 8;
  const currentDagNode = dagStatus.find((n) => n.id === problem?.dagNodeId);

  const whatYouDid = [];
  if (analysis?.primaryMethod) {
    whatYouDid.push(
      `Primary algorithmic method analyzed: \`${analysis.primaryMethod}()\`, classified as ${analysis.displayName} (${analysis.estimatedComplexity}).`
    );
  }
  if (Array.isArray(analysis?.evidence)) {
    for (const ev of analysis.evidence) {
      whatYouDid.push(ev);
    }
  }
  const activeSignals = [];
  if (signals.maxLoopDepth > 0) activeSignals.push(`Max loop nesting depth: ${signals.maxLoopDepth}`);
  if (signals.usesSort) activeSignals.push('Sorting (`Arrays.sort` / `Collections.sort`)');
  if (signals.usesHashMap) activeSignals.push('`HashMap` lookup');
  if (signals.usesHashSet) activeSignals.push('`HashSet` lookup');
  if (signals.usesStack) activeSignals.push('`Stack` / `ArrayDeque` LIFO');
  if (signals.isRecursive) activeSignals.push(`Direct recursion (${signals.selfCallCount} self-call(s))`);

  if (activeSignals.length > 0) {
    whatYouDid.push(`Detected structural building blocks: ${activeSignals.join(', ')}.`);
  }

  const nodeStatusLabel = currentDagNode
    ? `${currentDagNode.name} is currently ${currentDagNode.status}`
    : 'Concept progress tracked';

  const whereYouStand = {
    summary: `You have mastered ${masteredCount} of ${totalCount} core DSA concepts on your Mastery DAG. For "${problem?.title || 'this problem'}", ${nodeStatusLabel}.`,
    yourComplexity: analysis?.estimatedComplexity || 'N/A',
    targetPattern: optimalTarget,
    suboptimalPattern: suboptimalTarget,
    masteredCount,
    totalCount,
  };

  const whatCouldBeBetter = buildImprovementTips({
    analysis,
    problem,
    verdict,
    masteryOutcome,
  });

  return {
    headline: `${analysis?.displayName || 'Submission'} (${analysis?.estimatedComplexity || 'N/A'})`,
    verdict,
    masteryOutcome,
    whatYouDid,
    whereYouStand,
    whatCouldBeBetter,
  };
}

module.exports = {
  generateDetailedReview,
};
