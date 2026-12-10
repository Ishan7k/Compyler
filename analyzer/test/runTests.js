const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {
  analyzeJavaCode,
  loadDagDefinition,
  getDagStatus,
  evaluateSubmission,
  generateDetailedReview,
} = require('../src');

const sampleProblemPath = path.resolve(__dirname, '..', '..', 'backend', 'sample_problem.json');
const sampleProblem = JSON.parse(fs.readFileSync(sampleProblemPath, 'utf-8'));
const dagNodes = loadDagDefinition();

function runTest(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// 1. Brute Force Two Sum against sample_problem.json
runTest('1. Brute Force Nested Loop (Two Sum suboptimal)', () => {
  const code = `
    class Solution {
      public boolean hasPair(int[] arr, int target) {
        for (int i = 0; i < arr.length; i++) {
          for (int j = i + 1; j < arr.length; j++) {
            if (arr[i] + arr[j] == target) return true;
          }
        }
        return false;
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'BRUTE_FORCE_NESTED_LOOP');
  assert.strictEqual(analysis.estimatedComplexity, 'O(n^2)');

  const evalResult = evaluateSubmission({
    analysis,
    problem: sampleProblem,
    verdict: 'AC',
    userMastery: {},
    dagNodes,
  });

  assert.strictEqual(evalResult.masteryOutcome, 'SUBOPTIMAL');
  const twoPointersNode = evalResult.dagStatus.find((n) => n.id === 'two_pointers');
  const slidingWindowNode = evalResult.dagStatus.find((n) => n.id === 'sliding_window');
  assert.strictEqual(twoPointersNode.status, 'NEEDS_OPTIMIZATION');
  assert.strictEqual(slidingWindowNode.status, 'LOCKED');
  assert.strictEqual(evalResult.recommendation.priorityTopic.id, 'two_pointers');
});

// 2. Two-Pointer Converging (variable-name invariant)
runTest('2. Two-Pointer Converging (variable-name invariant + unlocks sliding_window)', () => {
  const code = `
    class Solution {
      public boolean check(int[] data, int goal) {
        int a = 0;
        int b = data.length - 1;
        while (a < b) {
          int sum = data[a] + data[b];
          if (sum == goal) return true;
          if (sum < goal) {
            a++;
          } else {
            b--;
          }
        }
        return false;
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'TWO_POINTER_CONVERGING');
  assert.strictEqual(analysis.estimatedComplexity, 'O(n)');

  const evalResult = evaluateSubmission({
    analysis,
    problem: sampleProblem,
    verdict: 'AC',
    userMastery: {},
    dagNodes,
  });

  assert.strictEqual(evalResult.masteryOutcome, 'OPTIMAL');
  const twoPointersNode = evalResult.dagStatus.find((n) => n.id === 'two_pointers');
  const slidingWindowNode = evalResult.dagStatus.find((n) => n.id === 'sliding_window');
  assert.strictEqual(twoPointersNode.status, 'MASTERED');
  assert.strictEqual(slidingWindowNode.status, 'UNLOCKED');
});

// 3. Dynamic Sliding Window (must NOT be misclassified as Brute Force)
runTest('3. Sliding Window Optimization (outer for + inner while)', () => {
  const code = `
    class Solution {
      public int minSubArrayLen(int target, int[] nums) {
        int left = 0;
        int sum = 0;
        int best = Integer.MAX_VALUE;
        for (int right = 0; right < nums.length; right++) {
          sum += nums[right];
          while (sum >= target) {
            best = Math.min(best, right - left + 1);
            sum -= nums[left];
            left++;
          }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'SLIDING_WINDOW');
  assert.strictEqual(analysis.dagNodeId, 'sliding_window');
});

// 4. Direct Recursion
runTest('4. Direct Recursion (Fibonacci without memo)', () => {
  const code = `
    class Solution {
      public int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'RECURSION_DIRECT');
  assert.strictEqual(analysis.dagNodeId, 'recursion_basics');
  assert.strictEqual(analysis.signals.selfCallCount, 2);
});

// 5. Memoization Top-Down DP
runTest('5. Memoization Top-Down DP (Recursion + memo array)', () => {
  const code = `
    class Solution {
      public int fibMemo(int n, int[] memo) {
        if (n <= 1) return n;
        if (memo[n] != -1) return memo[n];
        memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
        return memo[n];
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'MEMOIZATION_DP');
  assert.strictEqual(analysis.dagNodeId, 'memoization_dp');
});

// 6. Single-pass HashMap Lookup
runTest('6. Single-Pass HashMap Lookup', () => {
  const code = `
    import java.util.*;
    class Solution {
      public boolean twoSumHash(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
          if (seen.containsKey(target - nums[i])) return true;
          seen.put(nums[i], i);
        }
        return false;
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'HASH_LOOKUP_SINGLE_PASS');
  assert.strictEqual(analysis.dagNodeId, 'hash_lookup');
  assert.strictEqual(analysis.signals.usesHashMap, true);
});

// 7. Binary Search
runTest('7. Binary Search (O(log n) mid-point halving)', () => {
  const code = `
    class Solution {
      public int search(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l <= r) {
          int m = l + (r - l) / 2;
          if (nums[m] == target) return m;
          if (nums[m] < target) l = m + 1;
          else r = m - 1;
        }
        return -1;
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'BINARY_SEARCH');
  assert.strictEqual(analysis.dagNodeId, 'binary_search');
  assert.strictEqual(analysis.estimatedComplexity, 'O(log n)');
});

// 8. Stack Linear Traversal
runTest('8. Stack Linear Traversal (Valid Parentheses)', () => {
  const code = `
    import java.util.*;
    class Solution {
      public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
          if (c == '(') stack.push(')');
          else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'STACK_LINEAR');
  assert.strictEqual(analysis.dagNodeId, 'stack_basics');
  assert.strictEqual(analysis.signals.usesStack, true);
});

// 9. Non-AC submission does not grant mastery
runTest('9. Wrong Answer (WA) does not award DAG mastery', () => {
  const code = `
    class Solution {
      public boolean check(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l < r) { l++; r--; }
        return false;
      }
    }
  `;

  const analysis = analyzeJavaCode(code);
  const evalResult = evaluateSubmission({
    analysis,
    problem: sampleProblem,
    verdict: 'WA',
    userMastery: {},
    dagNodes,
  });

  assert.strictEqual(evalResult.masteryOutcome, 'FAILED_FUNCTIONAL');
  const initialDag = getDagStatus(dagNodes, evalResult.updatedMastery);
  assert.strictEqual(initialDag.find((n) => n.id === 'two_pointers').status, 'LOCKED');
});

// 10. Detailed Code Review Generator (Suboptimal vs Optimal)
runTest('10. Detailed Code Review Generator provides actionable refactoring tips', () => {
  const bfCode = `
    class Solution {
      public boolean hasPair(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
          for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] == target) return true;
          }
        }
        return false;
      }
    }
  `;
  const analysis = analyzeJavaCode(bfCode);
  const evalResult = evaluateSubmission({
    analysis,
    problem: sampleProblem,
    verdict: 'AC',
    userMastery: {},
    dagNodes,
  });
  const review = generateDetailedReview({
    analysis,
    problem: sampleProblem,
    verdict: 'AC',
    masteryOutcome: evalResult.masteryOutcome,
    dagStatus: evalResult.dagStatus,
  });

  assert.ok(review.whatYouDid.length >= 2);
  assert.ok(review.whereYouStand.summary.includes('Mastery DAG'));
  assert.ok(
    review.whatCouldBeBetter.some((tip) => tip.includes('Arrays.sort'))
  );
});

// 11. Prefix Sum Accumulation
runTest('11. Prefix Sum Accumulation (Running Sum)', () => {
  const code = `
    class Solution {
      public int[] runningSum(int[] nums) {
        int[] prefix = new int[nums.length];
        prefix[0] = nums[0];
        for (int i = 1; i < nums.length; i++) {
          prefix[i] = prefix[i - 1] + nums[i];
        }
        return prefix;
      }
    }
  `;
  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'PREFIX_SUM');
  assert.strictEqual(analysis.dagNodeId, 'prefix_sum');

  const scalarAccCode = `
    class Solution {
      public int[] runningSum(int[] nums) {
        int res[] = new int[nums.length];
        int sum = 0;
        for (int i = 0; i < nums.length; i++) {
          int curr = nums[i];
          sum += curr;
          res[i] = sum;
        }
        return res;
      }
    }
  `;
  const analysis2 = analyzeJavaCode(scalarAccCode);
  assert.strictEqual(analysis2.patternId, 'PREFIX_SUM');
  assert.strictEqual(analysis2.dagNodeId, 'prefix_sum');
});

// 12. Greedy + Sorting
runTest('12. Sorting & Greedy Choice', () => {
  const code = `
    import java.util.*;
    class Solution {
      public int findContentChildren(int[] g, int[] s) {
        Arrays.sort(g);
        Arrays.sort(s);
        int i = 0;
        for (int j = 0; j < s.length && i < g.length; j++) {
          if (s[j] >= g[i]) i++;
        }
        return i;
      }
    }
  `;
  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'GREEDY_SORTING');
  assert.strictEqual(analysis.dagNodeId, 'greedy_sorting');
});

// 13. Backtracking
runTest('13. Backtracking (Recursive loop exploration)', () => {
  const code = `
    class Solution {
      public int combinationSumCount(int[] nums, int target) {
        return backtrack(nums, target, 0);
      }
      private int backtrack(int[] nums, int rem, int start) {
        if (rem == 0) return 1;
        if (rem < 0) return 0;
        int ways = 0;
        for (int i = start; i < nums.length; i++) {
          ways += backtrack(nums, rem - nums[i], i);
        }
        return ways;
      }
    }
  `;
  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'BACKTRACKING');
  assert.strictEqual(analysis.dagNodeId, 'backtracking');
});

// 14. Tabulation Bottom-Up DP
runTest('14. Tabulation Bottom-Up DP (House Robber)', () => {
  const code = `
    class Solution {
      public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];
        int[] dp = new int[nums.length];
        dp[0] = nums[0];
        dp[1] = Math.max(nums[0], nums[1]);
        for (int i = 2; i < nums.length; i++) {
          dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i]);
        }
        return dp[nums.length - 1];
      }
    }
  `;
  const analysis = analyzeJavaCode(code);
  assert.strictEqual(analysis.patternId, 'TABULATION_DP');
  assert.strictEqual(analysis.dagNodeId, 'tabulation_dp');
});

console.log('\nAll Stage 1 analyzer tests finished.');
