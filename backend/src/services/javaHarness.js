/**
 * Converts a JS array of ints to a Java array literal, e.g. `new int[]{2, 7, 11, 15}`.
 */
function toJavaIntArrayLiteral(arr) {
  return `new int[]{${arr.join(', ')}}`;
}

/**
 * Escapes a JS string as a safe Java string literal.
 */
function toJavaStringLiteral(str) {
  return JSON.stringify(String(str));
}

/**
 * Generates the invocation block for a single test case inside Main.java.
 */
function buildTestCaseCall(problem, tc, index) {
  const method = problem.methodName;
  const tag = `__COMPYLER_CASE_${index}__:`;

  switch (problem.harnessType) {
    case 'intArray_to_int':
      return `System.out.println("${tag}" + sol.${method}(${toJavaIntArrayLiteral(tc.input.nums)}));`;
    case 'intArray_to_intArray':
      return `System.out.println("${tag}" + Arrays.toString(sol.${method}(${toJavaIntArrayLiteral(tc.input.nums)})).replace(" ", ""));`;
    case 'intArray_to_boolean':
      return `System.out.println("${tag}" + sol.${method}(${toJavaIntArrayLiteral(tc.input.nums)}));`;
    case 'intArray_int_to_boolean':
      return `System.out.println("${tag}" + sol.${method}(${toJavaIntArrayLiteral(tc.input.nums)}, ${tc.input.target}));`;
    case 'intArray_int_to_int':
      return `System.out.println("${tag}" + sol.${method}(${toJavaIntArrayLiteral(tc.input.nums)}, ${tc.input.target}));`;
    case 'intArray_int_to_intArray':
      return `System.out.println("${tag}" + Arrays.toString(sol.${method}(${toJavaIntArrayLiteral(tc.input.nums)}, ${tc.input.target})).replace(" ", ""));`;
    case 'intArray_intArray_to_int':
      return `System.out.println("${tag}" + sol.${method}(${toJavaIntArrayLiteral(tc.input.g)}, ${toJavaIntArrayLiteral(tc.input.s)}));`;
    case 'int_intArray_to_int':
      return `System.out.println("${tag}" + sol.${method}(${tc.input.target}, ${toJavaIntArrayLiteral(tc.input.nums)}));`;
    case 'int_to_int':
      return `System.out.println("${tag}" + sol.${method}(${tc.input.n}));`;
    case 'int_int_to_int':
      return `System.out.println("${tag}" + sol.${method}(${tc.input.a}, ${tc.input.b}));`;
    case 'string_to_boolean':
      return `System.out.println("${tag}" + sol.${method}(${toJavaStringLiteral(tc.input.s)}));`;
    case 'string_to_int':
      return `System.out.println("${tag}" + sol.${method}(${toJavaStringLiteral(tc.input.s)}));`;
    case 'string_to_string':
      return `System.out.println("${tag}" + sol.${method}(${toJavaStringLiteral(tc.input.s)}));`;
    case 'string_string_to_boolean':
      return `System.out.println("${tag}" + sol.${method}(${toJavaStringLiteral(tc.input.s)}, ${toJavaStringLiteral(tc.input.t)}));`;
    default:
      throw new Error(`Unsupported harnessType: ${problem.harnessType}`);
  }
}

/**
 * Wraps a student's `class Solution { ... }` into a compilable `Main.java` file
 * that executes all specified test cases in one run.
 */
function buildRunnableJavaSource(studentCode, problem, testCases) {
  if (/public\s+class\s+Main\b/.test(studentCode)) {
    return studentCode;
  }

  const imports = new Set(['import java.util.*;']);
  const strippedLines = [];

  for (const line of studentCode.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (/^import\s+[\w.*]+;\s*$/.test(trimmed)) {
      imports.add(trimmed);
    } else {
      strippedLines.push(line);
    }
  }

  const normalizedSolution = strippedLines
    .join('\n')
    .replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');

  const caseStatements = testCases
    .map((tc, idx) => `        ${buildTestCaseCall(problem, tc, idx)}`)
    .join('\n');

  return [
    Array.from(imports).join('\n'),
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Solution sol = new Solution();',
    caseStatements,
    '    }',
    '}',
    '',
    normalizedSolution,
  ].join('\n');
}

/**
 * Parses stdout lines prefixed with `__COMPYLER_CASE_i__:` and compares against expectedOutput.
 */
function evaluateTestOutputs(stdout, testCases) {
  const lines = (stdout || '').split(/\r?\n/);
  const outputMap = new Map();
  const userLogs = [];

  for (const line of lines) {
    const match = line.match(/^__COMPYLER_CASE_(\d+)__:(.*)$/);
    if (match) {
      outputMap.set(Number(match[1]), match[2].trim());
    } else if (line.trim() !== '') {
      userLogs.push(line);
    }
  }

  const results = testCases.map((tc, idx) => {
    const actualOutput = outputMap.has(idx) ? outputMap.get(idx) : '';
    const expectedOutput = String(tc.expectedOutput).trim();
    const passed = actualOutput === expectedOutput;

    return {
      caseIndex: idx + 1,
      input: tc.input,
      expectedOutput,
      actualOutput,
      passed,
    };
  });

  const allPassed = results.length > 0 && results.every((r) => r.passed);

  return {
    allPassed,
    passedCount: results.filter((r) => r.passed).length,
    totalCount: results.length,
    results,
    userLogs,
  };
}

module.exports = {
  buildRunnableJavaSource,
  evaluateTestOutputs,
};
