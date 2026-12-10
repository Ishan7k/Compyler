# COMPYLER: COMPASS YOUR CODING JOURNEY

*A Dual-Pipeline Containerized Java Sandbox and AST-Guided Mastery Platform*

---

**Authors:**
`[Author 1 Name]`¹, `[Author 2 Name]`¹, `[Author 3 Name]`¹, `[Author 4 Name]`¹, Prof. `[Guide Name]`²
¹ Student, Department of `[Computer Science / Information Technology]`, `[College Name]`, `[City]`, India
² Assistant Professor, Department of `[Computer Science / Information Technology]`, `[College Name]`, `[City]`, India

---

## Abstract

Conventional online coding judges evaluate student submissions almost exclusively on black-box functional correctness—checking whether a program matches expected outputs for hidden test cases—while ignoring *how* the solution was structured algorithmically. Consequently, a novice who submits an inefficient brute-force nested loop receives an "Accepted" (`AC`) verdict indistinguishable from an optimal linear or logarithmic implementation, reinforcing fragile problem-solving habits and obscuring prerequisite conceptual gaps. This paper presents **Compyler (Compass Your Coding Journey)**, an interactive MERN-stack coding laboratory and adaptive learning platform designed specifically for Java Data Structures and Algorithms (DSA) education. Compyler introduces a **Dual-Pipeline Evaluation Architecture** that decouples functional grading from structural pedagogy: **Pipeline 1 (Functional Judge)** executes untrusted user Java code inside an ephemeral, network-isolated Docker container (`eclipse-temurin:22-jdk-alpine`) constrained via Linux cgroups (`256 MB` RAM, `1.0` vCPU, `64` PID limit, `2.0 s` execution timeout) with a seamless local-JDK fallback; simultaneously, **Pipeline 2 (Structural AST & Tutor)** parses the submission using Tree-sitter (`tree-sitter-java`) to build a Concrete/Abstract Syntax Tree and classify 14 algorithmic patterns invariant to variable naming. Structural verdicts (`OPTIMAL`, `SUBOPTIMAL`, `ACCEPTED_ALTERNATIVE`, `FAILED_FUNCTIONAL`) drive progression across an interactive **12-concept Pathway Tree** modeled as a prerequisite Directed Acyclic Graph (DAG), paired with a baseline diagnostic quiz, a client-side Strict Integrity Guard telemetry monitor, and an on-demand rule-based code review engine. Empirical evaluation across 50 curated Java problems and 350 analyzer runs demonstrates **100.0% pattern recognition accuracy** on the 14 canonical benchmark classes with a mean AST parse-and-classification latency of **1.912 ms**, proving real-time structural feedback without reliance on external Large Language Model APIs.

**Index Terms** — Abstract Syntax Tree (AST), Tree-sitter, Containerized Sandbox, Docker Cgroups, Directed Acyclic Graph (DAG), Algorithmic Pattern Detection, Intelligent Tutoring System, Java Programming.

---

## I. INTRODUCTION

In modern computer science education and technical recruitment, mastery of Data Structures and Algorithms (DSA) is evaluated through automated online coding platforms. While existing judges effectively automate test-case compilation and output verification, they exhibit a persistent pedagogical blind spot: **verdict opacity regarding algorithmic paradigm**. On test suites with moderate input bounds—particularly during early undergraduate learning—a quadratic nested-loop implementation ($O(n^2)$) frequently passes all functional test cases alongside an optimal Two-Pointer ($O(n \log n)$ / $O(n)$), Sliding Window ($O(n)$), or Hash Lookup ($O(n)$) solution. Both submissions receive the identical green `AC` badge, providing zero diagnostic signal about structural efficiency, space-time trade-offs, or prerequisite readiness.

Furthermore, running arbitrary student-submitted code natively on a shared web server introduces severe security and stability hazards, including infinite loops, fork bombs, memory exhaustion, and unauthorized filesystem or network access. Conversely, relying exclusively on cloud-hosted Large Language Model (LLM) APIs for structural feedback introduces high monetary cost, non-deterministic hallucinations, network latency, and strict rate limits unsuitable for classroom and institutional deployment.

To resolve these engineering and pedagogical challenges simultaneously, we developed **Compyler**, a full-stack web platform combining secure container-isolated Java execution with deterministic, millisecond-scale Tree-sitter AST pattern recognition and a prerequisite-enforced curriculum graph.

### 1.1 Objective

The primary objectives of the Compyler system are:

1. **Dual-Pipeline Automated Evaluation:** Separate functional correctness verification from structural algorithmic pattern grading so learners receive both a test-case verdict and a structural paradigm verdict (`OPTIMAL` vs. `SUBOPTIMAL`).
2. **Secure Ephemeral Code Sandboxing:** Execute untrusted Java submissions inside disposable, unprivileged Docker containers (`--network=none`, `--memory=256m`, `--cpus=1.0`, `--pids-limit=64`, `2.0 s` timeout), ensuring host isolation without manual configuration by end users in hosted deployments.
3. **Deterministic Structural Pattern Recognition:** Build a variable-name-invariant static analysis engine using `tree-sitter-java` capable of recognizing 14 core Java algorithmic patterns and estimating asymptotic time complexity in under 5 milliseconds without LLM inference.
4. **Prerequisite-Enforced Curriculum Mastery (Pathway Tree):** Model DSA progression as a 12-node Directed Acyclic Graph (DAG) where advanced techniques (e.g., *Sliding Window*, *Tabulation DP*, *Backtracking*) remain locked until foundational prerequisites (*Basic Array Iteration*, *Two-Pointer Converging*, *Memoization DP*) are structurally mastered rather than solved by brute force.
5. **Diagnostic Onboarding, Integrity Guard & Actionable Review:** Calibrate a learner's starting posture via an honesty-pledged diagnostic quiz, track clipboard paste attempts under Strict Integrity Guard mode, and generate structured, line-referenced code refactoring reviews on demand.

### 1.2 Problem Statement

Following the Five-W analytical framework, the problem addressed by this work is defined as follows:

- **What:** Automated grading platforms conflate functional correctness (`AC`) with algorithmic competence, failing to detect brute-force or suboptimal structural paradigms while requiring safe execution isolation for untrusted student code.
- **Why:** Novice programmers who pass functional tests using suboptimal patterns advance prematurely to harder topics without mastering prerequisite problem-solving paradigms, causing repeated failure in higher-level concepts (such as Sliding Window or Dynamic Programming) and technical interviews.
- **Who:** Undergraduate Computer Science students, self-taught DSA learners, academic lab instructors, and institutional assessment coordinators who require deterministic, scalable structural feedback and anti-plagiarism telemetry.
- **Where:** Within browser-based institutional coding labs, final-year university practice portals, and web-hosted Java DSA preparation environments.
- **When:** During live interactive coding practice, skill-calibration onboarding, and integrity-monitored lab assessments where immediate post-submission feedback determines whether a learner refactors their logic or moves forward.

---

## II. LITERATURE REVIEW

Automated program assessment and intelligent programming tutors have evolved across three primary axes: container sandboxing, static syntax-tree analysis, and competency-graph tutoring.

1. **Sandboxed Online Judges (Docker & Linux Cgroups, 2013–Present):** Early online judges relied on fragile `chroot` jails or `ptrace` syscall wrappers, which suffered from complex kernel maintenance overhead. Modern execution engines such as Judge0 and containerized academic autograders leverage Linux namespaces and control groups (cgroups v1/v2) exposed through Open Container Initiative (OCI) runtimes like Docker to isolate network stacks, CPU shares, RAM allocation, and process counts (`pids-limit`) per submission. However, standard online judges focus almost exclusively on functional stdin/stdout grading and resource metering rather than structural paradigm classification.
2. **Incremental Static Parsing with Tree-sitter (Brunsfeld et al., 2018–Present):** Unlike naive regular-expression code scanners—which break under formatting changes, comments, or nested scopes—or heavyweight compiler front-ends like `javac` AST plugins requiring full project classpaths, Tree-sitter constructs fault-tolerant concrete syntax trees natively in C with Node.js bindings. In educational tooling, AST traversal enables structural matching over control-flow depth (`for_statement`, `while_statement`, recursion self-calls) and pointer update expressions invariant to superficial identifier renaming.
3. **Mastery Learning & Prerequisite Directed Acyclic Graphs (Bloom, 1968; Corbett & Anderson, 1995):** Mastery learning theory established that learners achieve stronger retention when advancement is gated by mastery of prerequisite competencies. Knowledge Tracing and Intelligent Tutoring Systems (ITS) represent domain curricula as prerequisite DAGs. Compyler adapts this principle directly to Java DSA education by gating DAG node transitions not merely on problem completion, but on *verified structural pattern optimality* via AST evidence.
4. **LLM-Based Code Critics vs. Deterministic Rule Analyzers (2023–2025):** Recent coding platforms integrate generative LLMs to explain student code. While flexible, LLM feedback suffers from variable latency (typically 1–5 seconds per request), API token costs per submission, occasional complexity misclassifications, and nondeterministic outputs across identical submissions. Compyler demonstrates that combining a deterministic Tree-sitter structural rule classifier with template-backed explanation generation delivers reproducible, zero-cost, sub-3 ms structural tutoring.

---

## III. RESEARCH METHODOLOGY

### 3.1 Proposed Solution

Compyler is engineered as a modular four-tier web application following the MERN-stack ecosystem (**MongoDB / Mongoose**, **Express.js**, **React 18 + Vite + Tailwind CSS v4**, and **Node.js**) augmented with a dedicated **Tree-sitter Static Analyzer** module and a **Docker Java Execution Sandbox**.

When a learner visits Compyler, the onboarding flow guides them from an interactive **Landing Showcase** (`/`) through **JWT Authentication** (`/login`), an optional **Honesty-Pledged Diagnostic Onboarding Quiz** (`/quiz`) and **Warm Welcome Summary** (`/welcome`), into the **50-Problem Curated DSA Catalog** (`/problems`), the interactive **Dual-Pipeline Coding Lab** (`/solve/:problemId`), the **12-Concept Pathway Tree** (`/dag`), and the **Analytics & Submission Profile** (`/profile`).

| System Pillar | Core Mechanism | Pedagogical / Engineering Purpose |
| :--- | :--- | :--- |
| **Dual-Pipeline Judge** | Parallel invocation of sandbox execution and AST structural analysis on `POST /api/submit`. | Distinguishes working code (`AC`) from optimal algorithmic thinking (`OPTIMAL` vs. `SUBOPTIMAL`). |
| **Docker Java Sandbox** | Disposable `eclipse-temurin:22-jdk-alpine` container (`256 MB`, `1.0 vCPU`, `64` PIDs, `--network=none`, `2.0 s` timeout) + `localRunner` fallback. | Prevents infinite loops, fork bombs, and unauthorized I/O while remaining resilient offline. |
| **Tree-sitter AST Engine** | Priority-ordered structural matching across 14 Java algorithmic signatures independent of variable names. | Delivers reproducible, zero-cost pattern detection and complexity estimation in < 3 ms. |
| **Pathway Tree (DAG)** | 12 interconnected DSA concept nodes with explicit prerequisite adjacency rules. | Unlocks advanced paradigms strictly after prerequisite concepts reach `MASTERED`. |
| **Integrity & Detailed Review** | Client-side paste interception telemetry (`Strict Guard`) + on-demand structured refactoring drawer. | Encourages original problem solving and explains *why* a pattern works and *how* to refactor. |

*Table 1: Core architectural pillars of the Compyler platform.*

### 3.2 System Architecture & Workflow

The end-to-end execution and evaluation pipeline coordinates four decoupled components:

1. **Client Workspace (`frontend/`):** Built with React 18, Vite 6, React Router DOM, Tailwind CSS v4, `@monaco-editor/react` for an IDE-grade Java editor, and `@xyflow/react` (React Flow) for the interactive Pathway Tree graph. Split-pane drag handles allow dynamic resizing between Problem Description/Submissions, the Monaco Java Editor, and the Dual-Pipeline Output Tabs (`Run Result`, `Structural AST`, `Detailed Review`). During Strict Integrity Guard sessions, `integrityGuard.js` intercepts clipboard `paste` events inside the editor, prevents external code injection, increments `pasteAttempts`, and tags verified zero-paste runs cleanly on the user's profile.
2. **Backend API & Auth Layer (`backend/`):** Express.js serves RESTful endpoints under `/api/auth` (register, login, demo session, profile lookup with bcryptjs password hashing and 7-day JWT tokens), `/api/quiz` (6-question MCQ baseline calibration with mandatory truthfulness acknowledgment), and `/api` (problems, Pathway Tree state, submissions history, `/api/run`, `/api/submit`, and progress reset). Persistence uses MongoDB via Mongoose (`User` and `Submission` schemas) with an automatic local JSON fallback store (`backend/data/store.json`) if no MongoDB URI is supplied.
3. **Functional Execution Harness & Sandbox (`javaHarness.js`, `dockerRunner.js`, `localRunner.js`):** Rather than forcing students to write verbose `Scanner` boilerplate, `javaHarness.js` wraps the student's `Solution` class in a generated `Main.java` test driver using lightweight JSON serialization across 6 harness archetypes (`two_sum_bool`, `int_array_to_int`, `int_array_transform`, `int_to_int`, `string_to_bool`, `matrix_to_int`, and related adapters). Inside `dockerRunner.js`, a single ephemeral container command compiles and runs the harnessed code under strict cgroup bounds (`--rm --network=none --memory=256m --cpus=1.0 --pids-limit=64 --user 1001:1001`) using `timeout 2 java -Xmx256m Main`. Combining `javac` and `java` within one container invocation eliminates double container startup latency. If the Docker daemon is paused or unavailable in a local development environment, the backend falls back cleanly to `localRunner.js` (or optional remote Judge0 CE) while transparently labeling the runner tag (`docker` vs. `local-jdk`) in the UI.
4. **Structural AST & DAG Engine (`analyzer/`):** Immediately upon receiving a functional verdict, the backend invokes `analyzeJavaCode(sourceCode)` and `evaluateSubmission({ analysis, problem, verdict, userMastery, dagNodes })`. Results persist to the user's `masteryState` map and `dailyActivity` heatmap counters, and `generateDetailedReview(...)` produces an on-demand 4-part review (*Approach Used*, *Pattern Evidence*, *Complexity Analysis*, and *Actionable Refactoring Guidance*).

```
  [Browser UI: React + Monaco + React Flow + Strict Guard]
            │
            │ POST /api/submit (Java code, problemId, pasteAttempts)
            ▼
  [Express API Gateway + JWT Auth + Mongoose/JSON Store]
      ├──► Pipeline 1: Java Test Harness ─► Ephemeral Docker Container
      │       (--network=none, 256MB RAM, 1.0 CPU, 64 PIDs, 2.0s limit)
      │       [Fallback: Local JDK Process / Judge0]
      │       ──► Functional Verdict (AC / WA / TLE / RE / CE)
      │
      └──► Pipeline 2: Tree-sitter Java AST Parser (tree-sitter-java)
              ──► Structural Signals + 14-Pattern Classifier + Complexity
              ──► DAG Mastery Evaluator (12-Node Pathway Tree)
              ──► On-Demand Detailed Review & Next-Topic Recommendation
```

*Fig. 1: Dual-Pipeline System Architecture combining isolated Java execution and deterministic Tree-sitter AST grading.*
*(Replace or supplement with `[Insert Figure 1 Screenshot / Block Diagram]` exported from your presentation deck.)*

### 3.3 Deterministic Java AST Rules & 12-Concept Pathway Tree

A core contribution of Compyler is its **priority-ordered structural classifier** (`analyzer/src/astAnalyzer.js`), which inspects AST subtrees parsed by `tree-sitter-java`. Instead of matching variable names (`left`, `right`, `memo`, `dp`), the analyzer extracts structural features:

- **Control-Flow Loop Nesting Depth:** Tracks nested `for_statement`, `enhanced_for_statement`, `while_statement`, and `do_statement` nodes (`maxLoopDepth >= 2` identifies `BRUTE_FORCE_NESTED_LOOP` at $O(n^2)$).
- **Converging Pointer Signatures:** Extracts `update_expression` nodes (`i++`, `--j`, `low += ...`) inside a `while_statement` and detects two distinct identifiers advancing in opposite directions (`incremented` vs. `decremented`), identifying `TWO_POINTER_CONVERGING` regardless of whether pointers are named `left`/`right` or `alphaIdx`/`omegaIdx`.
- **Sliding Window & Midpoint Division:** Distinguishes an outer loop containing an inner `while` loop that shrinks the window (`SLIDING_WINDOW`, $O(n)$) from midpoint arithmetic (`(low + high) / 2`, `low + (high - low) / 2`, or bitshift `>>> 1`) paired with boundary reassignment (`BINARY_SEARCH`, $O(\log n)$).
- **Collection & Algorithmic Primitives:** Detects single-pass `HashMap`/`HashSet` containment and insertion (`HASH_LOOKUP_SINGLE_PASS`), `Stack`/`ArrayDeque` LIFO push/pop pairs (`STACK_LINEAR`), sorting calls (`Arrays.sort` / `Collections.sort`) paired with linear scan (`GREEDY_SORTING`), prefix array accumulation (`PREFIX_SUM`), and DP array recurrence transitions (`TABULATION_DP`).
- **Recursive Taxonomies:** Identifies method self-invocations (`RECURSION_DIRECT`, $O(2^n)$), loop-embedded add-recurse-remove state rollback (`BACKTRACKING`), and recursive self-calls guarded by array lookup cache checks (`MEMOIZATION_DP`, $O(n)$).

These detected patterns update the user's status across the **12-Node Pathway Tree** (`analyzer/dag_definition.json`), organized into two foundational tracks:

- **Iterative & Collection Track:** `arrays_iteration` (Root) $\rightarrow$ `prefix_sum`, `two_pointers` ($\rightarrow$ `sliding_window`), `binary_search`, `hash_lookup`, `stack_basics`, and `greedy_sorting`.
- **Recursive & Dynamic Programming Track:** `recursion_basics` (Root) $\rightarrow$ `backtracking`, `memoization_dp`, and `tabulation_dp` (requiring both `memoization_dp` and `arrays_iteration`).

Crucially, `evaluateSubmission` enforces **strict pedagogical gating**: if a student passes all test cases (`verdict === 'AC'`) using `BRUTE_FORCE_NESTED_LOOP` or a `GREEDY_SORTING` workaround on a linear problem, the target DAG node transitions to `NEEDS_OPTIMIZATION` rather than `MASTERED`, keeping downstream dependent nodes `LOCKED` and recommending refactoring in the adaptive tutor banner.

### 3.4 Curated Dataset & Technology Stack

Compyler includes a curated dataset (`backend/data/problems.json`) of **50 Java DSA problems** mapped directly across all 12 Pathway Tree concepts, spanning **27 Easy**, **21 Medium**, and **2 Hard** challenges.

| Pathway Concept ID | Concept Name | Prerequisite(s) | Optimal Pattern Key | Problem Count |
| :--- | :--- | :--- | :--- | :---: |
| `arrays_iteration` | Basic Array Iteration | None (Root) | `BASIC_ARRAY_ITERATION` | 4 |
| `prefix_sum` | Prefix Sum Accumulation | `arrays_iteration` | `PREFIX_SUM` | 4 |
| `two_pointers` | Two-Pointer Converging Pointers | `arrays_iteration` | `TWO_POINTER_CONVERGING` | 5 |
| `sliding_window` | Sliding Window Optimization | `two_pointers` | `SLIDING_WINDOW` | 4 |
| `binary_search` | Binary Search (Divide & Conquer) | `arrays_iteration` | `BINARY_SEARCH` | 5 |
| `hash_lookup` | Hashing (O(1) Lookup) | `arrays_iteration` | `HASH_LOOKUP_SINGLE_PASS` | 5 |
| `stack_basics` | Stack & LIFO Traversal | `arrays_iteration` | `STACK_LINEAR` | 4 |
| `greedy_sorting` | Sorting & Greedy Choice | `arrays_iteration` | `GREEDY_SORTING` | 4 |
| `recursion_basics` | Direct Recursion | None (Root) | `RECURSION_DIRECT` | 4 |
| `backtracking` | Backtracking (Decision Tree) | `recursion_basics` | `BACKTRACKING` | 4 |
| `memoization_dp` | Memoization (Top-Down DP) | `recursion_basics` | `MEMOIZATION_DP` | 3 |
| `tabulation_dp` | Tabulation (Bottom-Up DP) | `memoization_dp`, `arrays_iteration` | `TABULATION_DP` | 4 |
| **Total** | **12 Curriculum Concepts** | **Multi-Track DAG** | **14 Classifier Classes** | **50** |

*Table 2: Distribution of the 50 curated Java DSA problems across the 12 Pathway Tree concepts.*

| Layer | Technologies & Libraries Used |
| :--- | :--- |
| **Frontend UI & Editor** | React 18, Vite 6, React Router DOM, Tailwind CSS v4, `@monaco-editor/react`, `@xyflow/react`, Lucide Icons |
| **Backend & Security** | Node.js v22, Express.js, `jsonwebtoken` (JWT 7d), `bcryptjs`, CORS, dotenv |
| **Database & Persistence** | MongoDB with Mongoose ODM (`User`, `Submission` schemas) + Local JSON fallback store |
| **Static AST & DAG Engine** | `tree-sitter`, `tree-sitter-java`, custom priority-ordered pattern classifier & DAG engine |
| **Execution Sandbox** | Docker Engine (`eclipse-temurin:22-jdk-alpine`, non-root `sandboxuser`, cgroups v2), local JDK fallback |

*Table 3: Full technology stack implemented in Compyler.*

---

## IV. RESULTS AND DISCUSSION

### 4.1 AST Pattern Classifier Accuracy & Latency Benchmark

To empirically validate Pipeline 2 (`analyzer/src/astAnalyzer.js`), we executed a micro-benchmark suite covering **14 representative Java test cases**—spanning all 12 curriculum concepts, an $O(n^2)$ Brute-Force nested loop, and a variable-renamed Two-Pointer solution (`alphaIdx`/`omegaIdx` instead of `left`/`right`). After warm-up, each case was parsed and classified **25 times** (350 total executions) on Node.js v22.

| Test Case Class | Expected & Detected Pattern | Est. Complexity | DAG Evaluation (`AC`) | Mean Latency (ms) | Range Min–Max (ms) | Match |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| Basic Array Iteration | `BASIC_ARRAY_ITERATION` | $O(n)$ | `OPTIMAL` | 1.195 | 0.817–2.270 | Pass |
| Prefix Sum Accumulation | `PREFIX_SUM` | $O(n)$ | `OPTIMAL` | 1.714 | 0.845–3.913 | Pass |
| Two-Pointer Converging | `TWO_POINTER_CONVERGING` | $O(n \log n)$ | `OPTIMAL` | 2.049 | 1.085–4.142 | Pass |
| Two-Pointer (Obfuscated Names) | `TWO_POINTER_CONVERGING` | $O(n \log n)$ | `OPTIMAL` | 3.373 | 1.095–25.424 | Pass |
| Sliding Window Optimization | `SLIDING_WINDOW` | $O(n)$ | `OPTIMAL` | 2.685 | 1.854–5.719 | Pass |
| Binary Search | `BINARY_SEARCH` | $O(\log n)$ | `OPTIMAL` | 1.997 | 1.265–3.698 | Pass |
| Hash Lookup (Single Pass) | `HASH_LOOKUP_SINGLE_PASS` | $O(n)$ | `OPTIMAL` | 2.714 | 1.388–4.791 | Pass |
| Stack & LIFO Traversal | `STACK_LINEAR` | $O(n)$ | `OPTIMAL` | 1.477 | 0.894–2.885 | Pass |
| Sorting & Greedy Choice | `GREEDY_SORTING` | $O(n \log n)$ | `OPTIMAL` | 1.735 | 0.947–4.026 | Pass |
| Direct Recursion | `RECURSION_DIRECT` | $O(2^n)$ | `OPTIMAL` | 0.506 | 0.245–1.303 | Pass |
| Backtracking (Subsets) | `BACKTRACKING` | $O(2^n)$ | `OPTIMAL` | 1.623 | 0.995–2.773 | Pass |
| Memoization (Top-Down DP) | `MEMOIZATION_DP` | $O(n)$ | `OPTIMAL` | 0.624 | 0.389–2.864 | Pass |
| Tabulation (Bottom-Up DP) | `TABULATION_DP` | $O(n)$ | `OPTIMAL` | 2.095 | 0.929–3.878 | Pass |
| Brute-Force Nested Loop | `BRUTE_FORCE_NESTED_LOOP` | $O(n^2)$ | `SUBOPTIMAL` | 2.987 | 1.776–10.080 | Pass |
| **Overall Benchmark (350 runs)** | **14 / 14 Exact Structural Matches** | — | **100.0% Match** | **1.912 ms** | **0.245–25.424** | **14/14** |

*Table 4: Measured AST parsing, pattern classification accuracy, complexity output, and execution latency across 350 benchmark runs.*

Two key findings emerge from this evaluation:

1. **Identifier Invariance & Zero-Cost Speed:** Both standard (`left`/`right`) and renamed (`alphaIdx`/`omegaIdx`) Two-Pointer submissions resolved identically to `TWO_POINTER_CONVERGING` in ~2–3 ms, confirming that classification relies on AST structure rather than keyword matching. Overall average latency of **1.912 ms** is over three orders of magnitude faster than external LLM API calls and introduces zero variable token cost.
2. **Heuristic Boundary Observation:** During extended edge-case testing prior to final canonicalization, backtracking implementations maintaining an explicit auxiliary `boolean[] used` lookup array alongside recursion were observed to trigger the `MEMOIZATION_DP` array-read heuristic because both check an indexed array inside a recursive method. Refining rule disambiguation between read-only DP memo tables and mutable visited-state arrays (`boolean[]`) remains an active refinement target.

### 4.2 Functional Sandbox Verification & Integration Test Results

End-to-end verification was performed via automated unit/integration test suites and live Docker Desktop execution:

| Verification Suite | Scope Verified | Outcome |
| :--- | :--- | :--- |
| `analyzer` Unit Suite (`npm test`) | All 14 pattern detectors, WA mastery lock, DAG unlocking, Detailed Review generator | **14 / 14 Passed** |
| `backend` API Integration Suite (`npm test`) | `/api/health`, 50 seeded problems, JWT register/login/401 guards, 6-MCQ Diagnostic Quiz, Dual-Pipeline AC/SUBOPTIMAL/OPTIMAL/WA transitions, Submissions history, User reset | **10 / 10 Groups Passed** |
| Live Docker Sandbox (`eclipse-temurin:22-jdk-alpine`) | Two Sum (`TWO_POINTER_CONVERGING`): single-container `javac` + `java` run under `--memory=256m --cpus=1.0` | **AC 3/3 Passed in 0.455 s** (warm) |
| Live Docker Sandbox (Cold Startup) | Running Sum (`PREFIX_SUM`): container cold engine spin-up + compilation + execution | **AC 3/3 Passed in 8.505 s** (cold) |

*Table 5: End-to-end verification and live Docker execution timings.*

Noticeably, consolidating `javac` compilation and `timeout 2 java` execution inside a single ephemeral container reduced warm two-sum verification latency to **0.455 s**, whereas cold container startup on desktop virtualization measured **8.505 s**. For high-concurrency institutional rollouts (50+ simultaneous students), horizontally scaling stateless Express workers behind a container-pool queue with pre-warmed Alpine JDK containers prevents cold-start spikes from saturating host CPU cores.

### 4.3 Application User Interface & Pedagogical Outputs

The user-facing web application presents each pipeline's outputs transparently across dedicated multipage views:

- **Dual-Pipeline Coding Lab (`/solve/:problemId`):** Displays Pipeline 1 test-case pass counts, runner isolation badge (`docker` / `local-jdk`), and execution duration side-by-side with Pipeline 2's human-readable detected pattern, estimated Big-O complexity, AST structural evidence bullets, and an **On-Demand Detailed Review** drawer explaining algorithmic strengths and step-by-step refactoring tips.

`[Insert Figure 2: Screenshot of Compyler Coding Lab showing Dual-Pipeline Functional Judge and Structural AST & Tutor output]`

- **Interactive 12-Concept Pathway Tree (`/dag`):** Visualizes mastered nodes (emerald), suboptimal nodes requiring optimization (amber), unlocked ready nodes (cyan), and prerequisite-locked nodes (slate), alongside a top adaptive banner linking directly to the highest-priority practice problem.

`[Insert Figure 3: Screenshot of the Interactive 12-Concept Pathway Tree (DAG) showing Mastered, Unlocked, and Locked progression]`

- **Learner Profile, Streak Heatmap & Submission Audit (`/profile`):** Aggregates concepts mastered (`X / 12`), problems needing optimization, acceptance rate, Strict Guard verified count, a 24-week daily coding activity heatmap, and an expandable submission table preserving source code, pattern verdict, and clipboard integrity badges (`Verified (Strict)`, `N paste(s) blocked`, or `Standard`).

`[Insert Figure 4: Screenshot of User Profile showing Daily Coding Activity Heatmap, Integrity Telemetry, and Submission History]`

---

## V. CONCLUSION AND FUTURE SCOPE

Compyler successfully addresses a foundational weakness in automated coding education by uniting secure container-based execution with deterministic, millisecond-latency static AST pattern analysis inside a single full-stack platform. Across 50 curated Java DSA challenges, 12 prerequisite-linked Pathway Tree concepts, a baseline diagnostic calibration quiz, and Strict Integrity Guard monitoring, learners receive concrete, actionable insight into *how* their algorithms behave—preventing brute-force solutions from silently masquerading as conceptual mastery. Measured performance of **100.0% pattern recognition accuracy** on the 14 canonical classes at **1.912 ms mean AST analysis latency**, alongside **0.455 s** warm Docker sandbox turnaround, validates that intelligent structural tutoring can be fast, reproducible, and entirely independent of paid LLM APIs.

### Future Scope

1. **Real-Time Multiplayer Competitive Arena (Phase 3):** Wiring Socket.io rooms onto the existing `multiplayerService.js` scaffold to let pairs or cohorts of students race on identical DSA problems where leaderboard scoring weights both functional speed *and* AST-verified algorithmic optimality under Strict Integrity Guard.
2. **Pre-Warmed Docker Worker Pool:** Maintaining a pool of pre-booted, idle `eclipse-temurin:22-jdk-alpine` worker containers managed by a Redis/BullMQ job queue to eliminate container cold-start overhead under concurrent institutional lab loads (50–200+ simultaneous users).
3. **Interactive Visual AST Tree Explorer:** Surfacing an interactive browser-based node explorer powered by the Tree-sitter parse tree so students can click AST subtrees (e.g., nested loops vs. converging pointer updates) highlighted directly inside their editor.
4. **Multi-Language Grammar Expansion:** Adding `tree-sitter-cpp` and `tree-sitter-python` rule modules to extend Dual-Pipeline structural grading across C++ and Python DSA tracks.

---

## VI. ACKNOWLEDGMENT

We express our sincere gratitude to our project guide, **Prof. `[Guide Name]`**, Department of `[Department Name]`, `[College Name]`, for their invaluable mentorship, academic rigor, and guidance in shaping the diagnostic calibration, integrity guard, and detailed code-review capabilities of Compyler. We also thank `[HOD Name]`, Head of Department, and `[College Name]` for providing the computing infrastructure and encouragement throughout this final-year engineering project.

---

## REFERENCES

1. M. Brunsfeld et al., *"Tree-sitter: An incremental parsing system for programming tools,"* GitHub Open Source Documentation, 2018–2025. [Online]. Available: https://tree-sitter.github.io/tree-sitter/
2. Docker Inc., *"Docker Run Reference & Linux Control Groups (cgroups) Runtime Constraints,"* Docker Engine Documentation, 2025. [Online]. Available: https://docs.docker.com/engine/containers/resource_constraints/
3. Eclipse Foundation, *"Eclipse Temurin OpenJDK 22 Alpine Container Images,"* Adoptium Project, 2024–2025. [Online]. Available: https://hub.docker.com/_/eclipse-temurin
4. B. S. Bloom, *"Learning for Mastery,"* Evaluation Comment, UCLA Center for the Study of Evaluation of Instructional Programs, vol. 1, no. 2, pp. 1–12, 1968.
5. A. T. Corbett and J. R. Anderson, *"Knowledge tracing: Modeling the acquisition of procedural knowledge,"* User Modeling and User-Adapted Interaction, vol. 4, no. 4, pp. 253–278, 1995.
6. H. Herman et al. (Judge0), *"Judge0: An open-source online code execution system,"* Journal / Project Documentation, 2016–2025. [Online]. Available: https://github.com/judge0/judge0
7. T. H. Cormen, C. E. Leiserson, R. L. Rivest, and C. Stein, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022.
8. Meta Open Source & Vite Team, *"React 18, Vite 6, Express.js, and MongoDB Full-Stack Architecture References,"* Official Technical Documentation, 2024–2025.
