const Parser = require('tree-sitter');
const Java = require('tree-sitter-java');

const LOOP_TYPES = new Set([
  'for_statement',
  'enhanced_for_statement',
  'while_statement',
  'do_statement',
]);

/**
 * Recursively traverses a Tree-sitter node and invokes visitor(node, depthInfo).
 */
function walkNode(node, visitor, context = { loopDepth: 0 }) {
  if (!node) return;
  const isLoop = LOOP_TYPES.has(node.type);
  const nextContext = isLoop
    ? { ...context, loopDepth: context.loopDepth + 1 }
    : context;

  visitor(node, nextContext);

  for (let i = 0; i < node.namedChildCount; i++) {
    walkNode(node.namedChild(i), visitor, nextContext);
  }
}

/**
 * Collects all descendant nodes matching a predicate.
 */
function findNodes(root, predicate) {
  const matches = [];
  walkNode(root, (node) => {
    if (predicate(node)) matches.push(node);
  });
  return matches;
}

/**
 * Extracts identifier updates (increment vs decrement) within a subtree.
 */
function extractPointerUpdates(rootNode) {
  const incremented = new Set();
  const decremented = new Set();

  walkNode(rootNode, (node) => {
    if (node.type === 'update_expression') {
      const idNode = node.namedChildren.find((c) => c.type === 'identifier');
      if (!idNode) return;
      const text = node.text;
      if (text.includes('++')) incremented.add(idNode.text);
      if (text.includes('--')) decremented.add(idNode.text);
    } else if (node.type === 'assignment_expression') {
      const left = node.childForFieldName('left');
      const right = node.childForFieldName('right');
      if (!left || left.type !== 'identifier' || !right) return;

      const text = node.text;
      if (text.includes('+=') || (right.type === 'binary_expression' && right.text.includes('+') && right.text.includes(left.text))) {
        incremented.add(left.text);
      } else if (text.includes('-=') || (right.type === 'binary_expression' && right.text.includes('-') && right.text.includes(left.text))) {
        decremented.add(left.text);
      }
    }
  });

  return { incremented, decremented };
}

function extractConditionIdentifiers(conditionNode) {
  if (!conditionNode) return [];
  const ids = new Set();
  walkNode(conditionNode, (node) => {
    if (node.type === 'identifier') {
      ids.add(node.text);
    }
  });
  return Array.from(ids);
}

function extractDeclaredVariables(rootNode) {
  const declared = new Set();
  walkNode(rootNode, (node) => {
    if (node.type === 'variable_declarator') {
      const nameNode = node.childForFieldName('name');
      if (nameNode && nameNode.type === 'identifier') {
        declared.add(nameNode.text);
      }
    }
  });
  return declared;
}

function detectBinarySearch(loopNode) {
  const condition = loopNode.childForFieldName('condition');
  const body = loopNode.childForFieldName('body');
  const condIds = extractConditionIdentifiers(condition);
  if (!body || condIds.length < 2) return null;

  const midCandidates = new Set();
  walkNode(body, (node) => {
    if (node.type === 'variable_declarator') {
      const nameNode = node.childForFieldName('name');
      const valueNode = node.childForFieldName('value');
      if (nameNode && valueNode) {
        const expr = valueNode.text;
        if (/(\/\s*2\b|>>>\s*1\b|>>\s*1\b)/.test(expr)) {
          midCandidates.add(nameNode.text);
        }
      }
    }
  });

  if (midCandidates.size === 0) return null;

  let boundUpdateCount = 0;
  let matchedMid = null;
  walkNode(body, (node) => {
    if (node.type === 'assignment_expression') {
      const left = node.childForFieldName('left');
      const right = node.childForFieldName('right');
      if (!left || left.type !== 'identifier' || !right) return;
      if (!condIds.includes(left.text)) return;

      for (const midVar of midCandidates) {
        const midRegex = new RegExp(`\\b${midVar}\\b`);
        if (midRegex.test(right.text)) {
          boundUpdateCount++;
          matchedMid = midVar;
        }
      }
    }
  });

  if (boundUpdateCount >= 1 && matchedMid) {
    return {
      line: loopNode.startPosition.row + 1,
      midVar: matchedMid,
    };
  }
  return null;
}

function detectConvergingTwoPointer(loopNode) {
  const condition = loopNode.childForFieldName('condition');
  const condIds = extractConditionIdentifiers(condition);
  if (condIds.length < 2) return null;

  const { incremented, decremented } = extractPointerUpdates(loopNode);

  for (const incVar of incremented) {
    for (const decVar of decremented) {
      if (incVar !== decVar && condIds.includes(incVar) && condIds.includes(decVar)) {
        return {
          line: loopNode.startPosition.row + 1,
          incVar,
          decVar,
        };
      }
    }
  }
  return null;
}

function detectSlidingWindow(outerLoopNode, outerDeclaredBeforeLoop) {
  const outerBody = outerLoopNode.childForFieldName('body');
  if (!outerBody) return null;

  const outerDeclaredInside = extractDeclaredVariables(outerBody);
  const { incremented: outerInc } = extractPointerUpdates(outerLoopNode);

  const innerWhileLoops = findNodes(
    outerBody,
    (n) => n.type === 'while_statement'
  );

  for (const innerWhile of innerWhileLoops) {
    const { incremented: innerInc } = extractPointerUpdates(innerWhile);
    for (const leftVar of innerInc) {
      if (!outerDeclaredBeforeLoop.has(leftVar) || outerDeclaredInside.has(leftVar)) {
        continue;
      }
      const rightVars = Array.from(outerInc).filter((v) => v !== leftVar);
      if (rightVars.length > 0) {
        return {
          outerLine: outerLoopNode.startPosition.row + 1,
          innerLine: innerWhile.startPosition.row + 1,
          leftVar,
          rightVar: rightVars[0],
        };
      }
    }
  }
  return null;
}

/**
 * Distinguishes iterative DP Tabulation vs Prefix Sum inside a single loop:
 * - Tabulation DP: writes `arr[i] = ...` reading >= 2 shifted states of the same array
 *   (e.g., `dp[i - 1]` and `dp[i - 2]`, or `Math.max/min` over prior `dp[...]` states).
 * - Prefix Sum: writes `arr[i] = arr[i - 1] + ...` (1 shifted self-read accumulating values).
 */
function detectArrayRecurrencePattern(bodyNode) {
  const loops = findNodes(bodyNode, (n) => LOOP_TYPES.has(n.type));
  for (const loop of loops) {
    const assignments = findNodes(loop, (n) => n.type === 'assignment_expression');
    for (const assign of assignments) {
      const left = assign.childForFieldName('left');
      const right = assign.childForFieldName('right');
      if (!left || left.type !== 'array_access' || !right) continue;

      const arrNode = left.childForFieldName('array');
      if (!arrNode) continue;
      const arrName = arrNode.text;

      const sameArrayReads = findNodes(right, (n) => {
        if (n.type !== 'array_access') return false;
        const rArr = n.childForFieldName('array');
        return rArr && rArr.text === arrName;
      });

      if (sameArrayReads.length >= 2 || (sameArrayReads.length >= 1 && /Math\.(max|min)/.test(right.text))) {
        return {
          type: 'TABULATION_DP',
          arrayName: arrName,
          line: assign.startPosition.row + 1,
        };
      }

      if (sameArrayReads.length === 1 && /-\s*1\b/.test(sameArrayReads[0].text)) {
        return {
          type: 'PREFIX_SUM',
          arrayName: arrName,
          line: assign.startPosition.row + 1,
        };
      }
    }

    // Style 2 Prefix Sum: running scalar accumulator (`sum += ...` / `sum = sum + ...`) written into `res[i] = sum`
    const { incremented } = extractPointerUpdates(loop);
    const nonIndexAccumulators = new Set();
    for (const v of incremented) {
      // Exclude simple loop index `i++`
      const isSimplePlusPlus = findNodes(loop, (n) => {
        if (n.type !== 'update_expression') return false;
        return n.text.includes(v);
      }).length > 0;
      if (!isSimplePlusPlus) {
        nonIndexAccumulators.add(v);
      }
    }

    if (nonIndexAccumulators.size > 0) {
      for (const assign of assignments) {
        const left = assign.childForFieldName('left');
        const right = assign.childForFieldName('right');
        if (!left || left.type !== 'array_access' || !right) continue;
        const arrNode = left.childForFieldName('array');
        if (!arrNode) continue;
        for (const acc of nonIndexAccumulators) {
          if (new RegExp(`\\b${acc}\\b`).test(right.text)) {
            return {
              type: 'PREFIX_SUM',
              arrayName: arrNode.text,
              line: assign.startPosition.row + 1,
            };
          }
        }
      }
    }
  }
  return null;
}

/**
 * Analyzes a single method_declaration for recursion, memoization, backtracking, loops, and data structures.
 */
function analyzeMethod(methodNode) {
  const nameNode = methodNode.childForFieldName('name');
  const methodName = nameNode ? nameNode.text : '<anonymous>';
  const bodyNode = methodNode.childForFieldName('body');
  if (!bodyNode) return null;

  const evidence = [];
  let maxLoopDepth = 0;
  let binarySearchMatch = null;
  let twoPointerMatch = null;
  let slidingWindowMatch = null;
  let nestedLoopLine = null;
  let singleLoopLine = null;

  const methodScopeVars = new Set();
  const paramsNode = methodNode.childForFieldName('parameters');
  if (paramsNode) {
    walkNode(paramsNode, (n) => {
      if (n.type === 'formal_parameter') {
        const pName = n.childForFieldName('name');
        if (pName) methodScopeVars.add(pName.text);
      }
    });
  }
  for (const child of bodyNode.namedChildren) {
    if (child.type === 'local_variable_declaration') {
      for (const v of extractDeclaredVariables(child)) {
        methodScopeVars.add(v);
      }
    }
  }

  walkNode(bodyNode, (node, ctx) => {
    if (!LOOP_TYPES.has(node.type)) return;

    if (ctx.loopDepth > maxLoopDepth) {
      maxLoopDepth = ctx.loopDepth;
    }

    const line = node.startPosition.row + 1;
    if (ctx.loopDepth === 1 && !singleLoopLine) singleLoopLine = line;
    if (ctx.loopDepth >= 2 && !nestedLoopLine) nestedLoopLine = line;

    if (!binarySearchMatch) {
      binarySearchMatch = detectBinarySearch(node);
    }

    if (!twoPointerMatch) {
      twoPointerMatch = detectConvergingTwoPointer(node);
    }

    if (ctx.loopDepth === 1 && !slidingWindowMatch) {
      slidingWindowMatch = detectSlidingWindow(node, methodScopeVars);
    }
  });

  // Inspect recursion (direct self-call)
  const selfCallLines = [];
  walkNode(bodyNode, (node) => {
    if (node.type === 'method_invocation') {
      const invokedName = node.childForFieldName('name');
      const invokedObj = node.childForFieldName('object');
      const isDirectOrThis = !invokedObj || invokedObj.text === 'this';
      if (isDirectOrThis && invokedName && invokedName.text === methodName) {
        selfCallLines.push(node.startPosition.row + 1);
      }
    }
  });

  // Inspect data structures, memoization, & backtracking cues
  let usesHashMap = false;
  let usesHashSet = false;
  let usesStack = false;
  let usesSort = false;
  let hasBacktrackAddRemove = false;
  let hasAddCall = false;
  let hasRemoveCall = false;
  let hasMemoArrayReadWrite = false;
  let hasMemoMapReadWrite = false;

  const arrayAccessWrites = new Set();
  const arrayAccessReads = new Set();

  walkNode(bodyNode, (node) => {
    if (node.type === 'object_creation_expression') {
      const typeNode = node.childForFieldName('type');
      const typeText = typeNode ? typeNode.text : '';
      if (typeText.includes('HashMap')) usesHashMap = true;
      if (typeText.includes('HashSet')) usesHashSet = true;
      if (typeText.includes('Stack') || typeText.includes('ArrayDeque')) usesStack = true;
    }

    if (node.type === 'method_invocation') {
      const text = node.text;
      if (text.includes('Arrays.sort') || text.includes('Collections.sort')) {
        usesSort = true;
      }
      if (/\.(containsKey|get)\s*\(/.test(text)) {
        arrayAccessReads.add('__map__');
      }
      if (/\.put\s*\(/.test(text)) {
        arrayAccessWrites.add('__map__');
      }
      if (/\.add\s*\(/.test(text)) hasAddCall = true;
      if (/\.remove\s*\(/.test(text)) hasRemoveCall = true;
    }

    if (node.type === 'assignment_expression') {
      const left = node.childForFieldName('left');
      if (left && left.type === 'array_access') {
        const arr = left.childForFieldName('array');
        if (arr) arrayAccessWrites.add(arr.text);
      }
    } else if (node.type === 'array_access') {
      const parent = node.parent;
      const isAssignLhs =
        parent &&
        parent.type === 'assignment_expression' &&
        parent.childForFieldName('left') === node;
      if (!isAssignLhs) {
        const arr = node.childForFieldName('array');
        if (arr) arrayAccessReads.add(arr.text);
      }
    }
  });

  hasBacktrackAddRemove = hasAddCall && hasRemoveCall;

  for (const arrName of arrayAccessWrites) {
    if (arrName === '__map__') {
      if (arrayAccessReads.has('__map__')) hasMemoMapReadWrite = true;
    } else if (arrayAccessReads.has(arrName)) {
      hasMemoArrayReadWrite = true;
    }
  }

  const isRecursive = selfCallLines.length > 0;
  const isMemoized = isRecursive && (hasMemoArrayReadWrite || hasMemoMapReadWrite);
  const isBacktracking = isRecursive && !isMemoized && (maxLoopDepth >= 1 || hasBacktrackAddRemove);
  const recurrenceMatch = !isRecursive ? detectArrayRecurrencePattern(bodyNode) : null;

  let patternId = 'CONSTANT_TIME_DIRECT';
  let displayName = 'Constant Time / Direct Logic';
  let estimatedComplexity = 'O(1)';
  let dagNodeId = null;

  if (isMemoized) {
    patternId = 'MEMOIZATION_DP';
    displayName = 'Memoization (Top-Down DP)';
    estimatedComplexity = 'O(n)';
    dagNodeId = 'memoization_dp';
    evidence.push(
      `Method '${methodName}' makes recursive self-call(s) at line(s) ${selfCallLines.join(', ')}`,
      hasMemoMapReadWrite
        ? 'Detected HashMap/Map cache lookup & store inside recursive method'
        : 'Detected memo array read & write inside recursive method'
    );
  } else if (isBacktracking) {
    patternId = 'BACKTRACKING';
    displayName = 'Backtracking (Decision Tree)';
    estimatedComplexity = 'O(2^n)';
    dagNodeId = 'backtracking';
    evidence.push(
      `Method '${methodName}' combines recursive self-call(s) at line(s) ${selfCallLines.join(', ')} with ${
        hasBacktrackAddRemove ? 'state choose/unchoose (.add/.remove)' : 'iterative branch exploration'
      }`
    );
  } else if (isRecursive) {
    patternId = 'RECURSION_DIRECT';
    displayName = 'Direct Recursion';
    estimatedComplexity = selfCallLines.length >= 2 ? 'O(2^n)' : 'O(n)';
    dagNodeId = 'recursion_basics';
    evidence.push(
      `Method '${methodName}' directly calls itself at line(s) ${selfCallLines.join(', ')}`
    );
  } else if (slidingWindowMatch) {
    patternId = 'SLIDING_WINDOW';
    displayName = 'Sliding Window Optimization';
    estimatedComplexity = 'O(n)';
    dagNodeId = 'sliding_window';
    evidence.push(
      `Outer loop at line ${slidingWindowMatch.outerLine} advances forward pointer while inner while-loop at line ${slidingWindowMatch.innerLine} shrinks outer-scoped pointer`
    );
  } else if (binarySearchMatch) {
    patternId = 'BINARY_SEARCH';
    displayName = 'Binary Search (Halving Interval)';
    estimatedComplexity = 'O(log n)';
    dagNodeId = 'binary_search';
    evidence.push(
      `Loop at line ${binarySearchMatch.line} computes midpoint and halves search bounds via mid-based assignment`
    );
  } else if (twoPointerMatch) {
    patternId = 'TWO_POINTER_CONVERGING';
    displayName = 'Two-Pointer Converging';
    estimatedComplexity = usesSort ? 'O(n log n)' : 'O(n)';
    dagNodeId = 'two_pointers';
    evidence.push(
      `Converging loop at line ${twoPointerMatch.line}: two condition pointers advance in opposite directions (increment vs. decrement)`
    );
    if (usesSort) {
      evidence.push('Detected sorting call (Arrays.sort / Collections.sort) prior to or alongside traversal');
    }
  } else if (recurrenceMatch && recurrenceMatch.type === 'TABULATION_DP') {
    patternId = 'TABULATION_DP';
    displayName = 'Tabulation (Bottom-Up DP)';
    estimatedComplexity = maxLoopDepth >= 2 ? `O(n^${maxLoopDepth})` : 'O(n)';
    dagNodeId = 'tabulation_dp';
    evidence.push(
      `Iterative bottom-up DP recurrence on array '${recurrenceMatch.arrayName}' at line ${recurrenceMatch.line}`
    );
  } else if (maxLoopDepth >= 2) {
    patternId = 'BRUTE_FORCE_NESTED_LOOP';
    displayName = 'Brute Force Nested Loop';
    estimatedComplexity = maxLoopDepth === 2 ? 'O(n^2)' : `O(n^${maxLoopDepth})`;
    dagNodeId = 'arrays_iteration';
    evidence.push(
      `Detected loop nesting depth of ${maxLoopDepth} (inner loop begins at line ${nestedLoopLine})`
    );
  } else if (maxLoopDepth === 1) {
    if (usesStack) {
      patternId = 'STACK_LINEAR';
      displayName = 'Stack-Based Linear Traversal';
      estimatedComplexity = 'O(n)';
      dagNodeId = 'stack_basics';
      evidence.push(
        `Single loop at line ${singleLoopLine} paired with Stack / ArrayDeque LIFO structure`
      );
    } else if (usesHashMap || usesHashSet) {
      patternId = 'HASH_LOOKUP_SINGLE_PASS';
      displayName = 'Single-Pass Hash Lookup';
      estimatedComplexity = 'O(n)';
      dagNodeId = 'hash_lookup';
      evidence.push(
        `Single loop at line ${singleLoopLine} paired with ${usesHashMap ? 'HashMap' : 'HashSet'} lookup`
      );
    } else if (recurrenceMatch && recurrenceMatch.type === 'PREFIX_SUM') {
      patternId = 'PREFIX_SUM';
      displayName = 'Prefix Sum Accumulation';
      estimatedComplexity = 'O(n)';
      dagNodeId = 'prefix_sum';
      evidence.push(
        `Single loop at line ${singleLoopLine} builds running prefix array '${recurrenceMatch.arrayName}' from prior index`
      );
    } else if (usesSort) {
      patternId = 'GREEDY_SORTING';
      displayName = 'Sorting & Greedy Choice';
      estimatedComplexity = 'O(n log n)';
      dagNodeId = 'greedy_sorting';
      evidence.push(
        `Sorted input via Arrays.sort / Collections.sort followed by single-pass greedy traversal at line ${singleLoopLine}`
      );
    } else {
      patternId = 'BASIC_ARRAY_ITERATION';
      displayName = 'Basic Array Iteration';
      estimatedComplexity = 'O(n)';
      dagNodeId = 'arrays_iteration';
      evidence.push(`Single-level loop detected at line ${singleLoopLine}`);
    }
  } else {
    evidence.push('No loops or recursive self-calls detected');
  }

  return {
    methodName,
    patternId,
    displayName,
    estimatedComplexity,
    dagNodeId,
    signals: {
      maxLoopDepth,
      isRecursive,
      selfCallCount: selfCallLines.length,
      usesHashMap,
      usesHashSet,
      usesStack,
      usesSort,
      hasBinarySearch: Boolean(binarySearchMatch),
      hasTwoPointer: Boolean(twoPointerMatch),
      hasSlidingWindow: Boolean(slidingWindowMatch),
      hasMemoization: isMemoized,
      hasBacktracking: isBacktracking,
      hasTabulationDp: recurrenceMatch?.type === 'TABULATION_DP',
      hasPrefixSum: recurrenceMatch?.type === 'PREFIX_SUM',
    },
    evidence,
  };
}

const PATTERN_PRIORITY = {
  MEMOIZATION_DP: 6,
  TABULATION_DP: 6,
  BACKTRACKING: 5,
  SLIDING_WINDOW: 5,
  BINARY_SEARCH: 5,
  TWO_POINTER_CONVERGING: 5,
  GREEDY_SORTING: 4,
  PREFIX_SUM: 4,
  STACK_LINEAR: 4,
  HASH_LOOKUP_SINGLE_PASS: 4,
  RECURSION_DIRECT: 4,
  BRUTE_FORCE_NESTED_LOOP: 3,
  BASIC_ARRAY_ITERATION: 2,
  CONSTANT_TIME_DIRECT: 1,
};

function analyzeJavaCode(sourceCode) {
  if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
    throw new Error('Source code must be a non-empty string.');
  }

  const parser = new Parser();
  parser.setLanguage(Java);
  const tree = parser.parse(sourceCode);
  const hasSyntaxErrors = tree.rootNode.hasError;

  const methodNodes = findNodes(tree.rootNode, (n) => n.type === 'method_declaration');
  const methodAnalyses = methodNodes
    .map(analyzeMethod)
    .filter(Boolean);

  if (methodAnalyses.length === 0) {
    return {
      hasSyntaxErrors,
      patternId: 'UNKNOWN',
      displayName: 'Unclassified / No Method Found',
      estimatedComplexity: 'N/A',
      dagNodeId: null,
      signals: {},
      evidence: ['No Java method_declaration nodes found in source code'],
      methodsAnalyzed: [],
    };
  }

  const sorted = [...methodAnalyses].sort((a, b) => {
    const pDiff = (PATTERN_PRIORITY[b.patternId] || 0) - (PATTERN_PRIORITY[a.patternId] || 0);
    if (pDiff !== 0) return pDiff;
    if (a.methodName === 'main' && b.methodName !== 'main') return 1;
    if (b.methodName === 'main' && a.methodName !== 'main') return -1;
    return 0;
  });

  const primary = sorted[0];

  return {
    hasSyntaxErrors,
    patternId: primary.patternId,
    displayName: primary.displayName,
    estimatedComplexity: primary.estimatedComplexity,
    dagNodeId: primary.dagNodeId,
    primaryMethod: primary.methodName,
    signals: primary.signals,
    evidence: primary.evidence,
    methodsAnalyzed: methodAnalyses,
  };
}

module.exports = {
  analyzeJavaCode,
};
