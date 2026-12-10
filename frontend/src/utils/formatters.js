const PATTERN_LABELS = {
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
  CONSTANT_TIME_DIRECT: 'Direct Constant-Time',
};

/**
 * Formats a canonical pattern string or patternId into a clean human-readable label.
 * Example: "TWO_POINTER_CONVERGING (O(n))" -> "Two-Pointer Converging (O(n))"
 */
export function formatPatternLabel(rawPattern, displayName = null) {
  if (!rawPattern && !displayName) return 'Unknown Pattern';
  const str = String(rawPattern || '').trim();
  const match = str.match(/^([A-Z0-9_]+)(?:\s+(\(.*\)))?$/);
  if (match) {
    const key = match[1];
    const complexity = match[2] ? ` ${match[2]}` : '';
    const readable =
      displayName ||
      PATTERN_LABELS[key] ||
      key
        .toLowerCase()
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    return `${readable}${complexity}`;
  }
  return displayName || str;
}
