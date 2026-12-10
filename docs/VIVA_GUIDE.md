# Compyler — Project & Viva Master Guide

> **Compyler: Compass Your Coding Journey**
> A plain-English, end-to-end guide for you and your group members to understand, divide, demo, and confidently defend every part of Compyler in front of your project guide and external examiners.

---

## 1. The Core Vision (Your 30-Second Elevator Pitch)

**What problem does Compyler solve?**
Traditional online judges (like LeetCode or HackerRank) are **black-box I/O matchers**: if your Java code passes sample test cases, you get **Accepted (`AC`)**—whether you wrote an optimal $O(n)$ Two-Pointer solution or a slow $O(n^2)$ brute-force nested loop.

**What does Compyler do differently?**
Compyler **decouples evaluation into two simultaneous pipelines** whenever a student clicks **Submit**:
1. **Functional Correctness Pipeline:** Compiles and executes the Java code inside an **ephemeral, resource-capped Docker container** (`1.0 vCPU`, `256 MB RAM`, `--network=none`, `2.0s` timeout) to produce standard judge verdicts (`AC`, `WA`, `TLE`, `MLE`, `CE`, `RE`).
2. **Structural Pattern Pipeline:** Parses the student's Java source code using **Tree-sitter (`tree-sitter-java`)** to build an **Abstract Syntax Tree (AST)** and deterministically identify *which algorithmic pattern* they actually used—completely independent of variable names or formatting.

This structural diagnosis updates the student's **12-concept DSA Prerequisite DAG (Directed Acyclic Graph)**, unlocks advanced topics only when prerequisites are mastered optimally, and gives an on-demand **Detailed Code Review**.

---

## 2. Complete Tech Stack (And Why We Chose Each Tool)

| Layer | Technology Used | Why It Was Chosen (Viva Answer) |
| :--- | :--- | :--- |
| **Frontend UI** | **React 18 + Vite + Tailwind CSS** | Fast SPA tooling; Tailwind enables a clean dark-mode developer IDE aesthetic without generic template styling. |
| **Routing** | **React Router (`react-router-dom`)** | Clean multi-page separation (`/`, `/login`, `/welcome`, `/quiz`, `/problems`, `/solve/:problemId`, `/dag`, `/profile`). |
| **Code Editor** | **Monaco Editor (`@monaco-editor/react`)** | The exact editor core used in VS Code—supports Java syntax highlighting and custom keydown/paste event interception for Strict Guard. |
| **Graph Visualization** | **React Flow (`@xyflow/react`)** | Renders the 12-node DSA Prerequisite DAG interactively with color-coded mastery states and animated prerequisite edges. |
| **Backend API** | **Node.js + Express.js** | Keeps the entire backend + AST analyzer in one unified JavaScript stack and handles concurrent dual-pipeline execution via `Promise.all`. |
| **Database** | **MongoDB + Mongoose** | Stores `User` profiles, quiz calibration, mastery maps, and `Submission` logs (with a graceful local JSON fallback if MongoDB is offline). |
| **Authentication** | **JWT (`jsonwebtoken`) + `bcryptjs`** | Stateless token auth with salted bcrypt password hashing, plus a one-click Demo Student (`student_01`) endpoint for smooth live demos. |
| **AST Analyzer** | **Tree-sitter + `tree-sitter-java`** | Real compiler-grade Concrete/Abstract Syntax Tree parser (used by GitHub, Neovim, Zed) that lets us walk Java AST nodes deterministically. |
| **Code Sandbox** | **Docker (`eclipse-temurin:22-jdk-alpine`)** | Isolates untrusted student code using Linux cgroups (`--memory=256m`, `--cpus=1.0`, `--pids-limit=64`, `--network=none`) and non-root `sandboxuser`, with Judge0 Cloud and local JDK fallbacks. |

---

## 3. End-to-End User Journey (Multi-Page Flow)

1. **`/` — Landing Page (`LandingPage.jsx`):**
   - Introduces Compyler's Dual-Pipeline concept to first-time visitors.
   - Includes an **Interactive AST Preview** where visitors toggle between *Brute Force $O(n^2)$* and *Two-Pointer $O(n \log n)$* to see how traditional judges stop at `AC` while Compyler diagnoses optimality.
2. **`/login` — Authentication (`LoginPage.jsx`):**
   - Students can **Sign In**, **Register** a new account, or click **Continue as Demo Student (`student_01`)**.
3. **`/welcome` — Trust & Honesty Welcome (`WelcomePage.jsx`):**
   - Greets the user by name, explains Compyler's honesty-first philosophy, shows their current skill/mastery snapshot, and directs unassessed users to the Diagnostic Skill Check.
4. **`/quiz` — Diagnostic Onboarding Quiz (`QuizPage.jsx`):**
   - Starts with a **mandatory Honesty & Integrity Disclaimer** checkbox (cannot submit without acknowledging it).
   - Grades 6 Java syntax, complexity, and DP questions (`backend/data/quizQuestions.json`) on the server (`POST /api/quiz/submit`) into **Beginner** (`0–2`), **Intermediate** (`3–4`), or **Advanced** (`5–6`) and recommends a starting DAG topic.
5. **`/problems` — Problem Explorer (`ProblemsPage.jsx`):**
   - LeetCode-style searchable, filterable table of all **12 curated Java problems** (`backend/data/problems.json`) showing mastery status (`Mastered`, `Suboptimal`, `Unlocked`, `Locked`) and the Adaptive Tutor's next recommended problem.
6. **`/solve/:problemId` — Resizable Coding Lab (`SolvePage.jsx`):**
   - **Draggable split panes:** Drag horizontally between Description and Editor, and vertically between Editor and Console.
   - **Strict Guard (Anti-Copy-Paste):** Toggleable assessment mode that blocks `Ctrl+V` / `Cmd+V`, DOM `paste`, and right-click context menu, while counting `pasteAttempts` and `tabSwitches`.
   - **Dual-Pipeline Output (`DualPipelinePanel.jsx`):** Displays **Functional Judge** (`AC`/`WA`/`CE`/`TLE`/`RE` + per-case results + `Runner: docker`) alongside **AST Pattern & Mastery** (detected pattern, complexity, line-number AST evidence, collapsible AST signals, and **Detailed Review** button).
   - **Detailed Code Review Drawer (`DetailedReviewDrawer.jsx`):** On-demand 3-part review (*What You Did*, *Where You Stand*, *What Could Be Better*).
7. **`/dag` — 12-Concept Mastery DAG (`DagGraphView.jsx`):**
   - Interactive dependency graph colored **Green** (`Mastered`), **Amber** (`Needs Optimization` — solved via Brute Force), **Cyan** (`Unlocked`), or **Muted Gray** (`Locked` — prerequisite not yet mastered).
8. **`/profile` — Profile & Progress Tracker (`ProfilePage.jsx`):**
   - Displays user details, calibrated Diagnostic Level + *Retake Skill Check*, Concepts Mastered (`X / 12`), Acceptance Rate, Strict Verified count (Strict Guard ON with 0 paste attempts), full Submission History table, Reset Progress, and Sign Out.

---

## 4. How the Engineering Actually Works (Under the Hood)

### A. Why Student Code Isn't Polluted by the Test Harness (`javaHarness.js`)
Students write clean LeetCode-style `class Solution { ... }` methods (not boilerplate `Scanner` input parsing).
- When submitted to `POST /api/submit`:
  1. **Pipeline 2 (`analyzeJavaCode`)** receives **only the student's raw `class Solution` code**—so the test runner loop never interferes with AST loop-depth counting.
  2. **Pipeline 1 (`executeWithDocker`)** passes the code through `buildRunnableJavaSource()` in `backend/src/services/javaHarness.js`, which extracts `import` statements to the top, removes any extra `public` modifier on `Solution`, and wraps it with a `public class Main` that invokes all test cases printing `__COMPYLER_CASE_0__:<output>`.

### B. Single-Container Ephemeral Docker Execution (`dockerRunner.js`)
For every run/submit:
1. Backend creates an isolated temporary folder in `os.tmpdir()` and writes `Main.java`.
2. Runs **one** ephemeral container (`docker run --rm --network=none --memory=256m --cpus=1.0 --pids-limit=64 -v <tempDir>:/sandbox compyler-java-runner sh -c ...`):
   - Compiles with `javac Main.java` (if compilation fails, exits with custom code `200` → **`CE`**).
   - Runs with `timeout 2 java -Xmx256m Main` (if >2s, `timeout` exits `124`/`143` → **`TLE`**; if OOM `137`/`OutOfMemoryError` → **`MLE`**; other crash → **`RE`**).
3. Parses `__COMPYLER_CASE_i__:` stdout lines to return **`AC`** or **`WA`**, and deletes the temporary folder in a `finally` block.

### C. Deterministic Tree-sitter Java AST Classification (`astAnalyzer.js`)
Instead of fragile regex matching or expensive/unpredictable LLM calls, `astAnalyzer.js` parses Java into a syntax tree and checks structural rules:
- **Loop Nesting Depth:** Counts nested `for_statement`, `enhanced_for_statement`, `while_statement`, and `do_statement` → depth $\ge 2$ flags `BRUTE_FORCE_NESTED_LOOP` ($O(n^2)$).
- **Two-Pointer vs. Sliding Window:**
  - *Two-Pointer Converging:* Loop condition compares two distinct variables where one increments (`++`/`+=`) and the other decrements (`--`/`-=`).
  - *Sliding Window:* Outer loop advances a forward pointer while an inner `while` loop increments a *separate* outer-scoped pointer in the same direction (never misclassified as brute force!).
- **Binary Search:** Loop computes a midpoint (`/` `2`, `>>> 1`, `>> 1`) and assigns a condition bound using that midpoint variable.
- **Prefix Sum vs. Bottom-Up DP Tabulation:**
  - *Prefix Sum:* Loop assigns `arr[i] = arr[i - 1] + ...` (single shifted self-read).
  - *Tabulation DP:* Loop assigns `arr[i] = ...` reading $\ge 2$ prior states (e.g., `dp[i - 1]` and `dp[i - 2]`) or using `Math.max`/`Math.min` over prior DP states.
- **Recursion vs. Backtracking vs. Memoization DP:**
  - Checks `method_invocation` calling the enclosing method name (`isRecursive`).
  - With `memo[]` array or `HashMap` read/write → `MEMOIZATION_DP`.
  - With a loop or `.add()`/`.remove()` state mutation → `BACKTRACKING`.
  - Pure self-call → `RECURSION_DIRECT`.
- **Hashing / Stack / Greedy Sorting:** Detects `HashMap`/`HashSet`, `Stack`/`ArrayDeque`, and `Arrays.sort`/`Collections.sort` + single loop.

### D. The 12-Concept Prerequisite DAG (`dag_definition.json` & `dagEngine.js`)
- **Track 1 (Iterative & Linear):** `arrays_iteration` → `prefix_sum`, `two_pointers` (→ `sliding_window`), `binary_search`, `hash_lookup`, `stack_basics`, `greedy_sorting`.
- **Track 2 (Recursive & DP):** `recursion_basics` → `backtracking`, `memoization_dp` (and `memoization_dp` + `arrays_iteration` → `tabulation_dp`).
- Only an **`AC`** functional verdict **matching the optimal pattern** promotes a node to `MASTERED` and unlocks dependent nodes. Passing with Brute Force marks the target concept `NEEDS_OPTIMIZATION`.

---

## 5. Team Role Division (How to Present Together)

If you have a 3–4 member group, divide ownership cleanly like this:
1. **Member 1 — Sandboxed Execution & Systems Engineering:** Owns `docker/Dockerfile`, `dockerRunner.js`, `judge0Service.js`, `localRunner.js`, and `javaHarness.js` (explains cgroups limits, container isolation, `AC/WA/TLE/MLE/CE/RE` handling).
2. **Member 2 — AST Pattern Engine & Prerequisite DAG:** Owns `analyzer/` (`astAnalyzer.js`, `dagEngine.js`, `reviewGenerator.js`, `dag_definition.json`, 14 unit tests).
3. **Member 3 — MERN Backend, Database & Security:** Owns Express API (`server.js`, `api.js`, `auth.js`, `quiz.js`), MongoDB Mongoose models (`User.js`, `Submission.js`), JWT middleware, and `storeService.js` fallback.
4. **Member 4 — Multi-Page React Frontend & UX:** Owns `frontend/src/` (`LandingPage`, `LoginPage`, `WelcomePage`, `QuizPage`, `ProblemsPage`, `SolvePage` resizable panes + Strict Guard, `DagGraphView`, `ProfilePage`, `DetailedReviewDrawer`).

---

## 6. Tough Questions Your Guide Might Ask (With Honest Answers)

**Q1: "Why use Tree-sitter AST instead of calling ChatGPT/Gemini API to classify the code?"**
> **Answer:** AST parsing is **100% deterministic, zero-latency, offline-safe, and explainable**. An LLM can hallucinate or give different answers on two identical runs, and costs money/quota per submission. Tree-sitter parses real Java grammar in milliseconds and gives exact line-number evidence (`Converging loop at line 18...`) that we can prove mathematically.

**Q2: "What happens if a student renames variables (`left` → `a`, `right` → `b`) or adds comments?"**
> **Answer:** Our analyzer inspects **AST node types and structural relationships** (like `update_expression` directions inside a `while_statement` condition), never variable names or comments—so renaming variables does not fool the classifier.

**Q3: "How do you prevent a student's infinite loop or malicious Java code from crashing your server?"**
> **Answer:** Every submission runs inside an ephemeral `--rm` Docker container with `--network=none` (cannot make internet calls or scan local ports), `--memory=256m`, `--cpus=1.0`, `--pids-limit=64` (prevents fork bombs), non-root `sandboxuser`, and a hard `2.0s` execution timeout.

**Q4: "Why did you include `Strict Guard` and the Diagnostic Quiz?"**
> **Answer:** Following your suggestion—first, the Diagnostic Quiz (with a mandatory honesty acknowledgment) establishes an accurate baseline (`Beginner`/`Intermediate`/`Advanced`) before practicing; second, Strict Guard blocks pasting in Monaco Editor and logs paste attempts and tab switches directly onto each submission record in MongoDB so genuine problem-solving is verifiable.

**Q5: "What is left / future scope?"**
> **Answer:** We already scaffolded **Phase 3 (Multiplayer Competitive Arena)** in `backend/src/services/multiplayerService.js` and `frontend/src/components/MultiplayerArena.jsx` for real-time 1-v-1 invite rooms via Socket.io ranked by AST optimality, along with expanding language support beyond Java (C++/Python via `tree-sitter-cpp` and `tree-sitter-python`).

---

## 7. 5-Minute Live Demo Script for Your Guide Meeting

1. **Start at `http://localhost:5173/` (Landing Page):** Toggle *Brute Force* vs *Two-Pointer* on the interactive card to explain the core problem statement in 20 seconds.
2. **Register a fresh user (`/login`) → Welcome (`/welcome`) → Skill Check (`/quiz`):** Show the mandatory **Honesty Disclaimer** checkbox, submit the 6-question quiz, and show the calibrated level + recommended starting topic.
3. **Open `Two Sum` (`/solve/arr_01`):**
   - Drag the resizable panes slightly to show the IDE ergonomics.
   - Submit **Brute Force** first → show **`AC (3/3)`** in Docker (`Runner: docker`) paired with **`SUBOPTIMAL` (`BRUTE_FORCE_NESTED_LOOP`)**!
   - Click **Detailed Review** → show *What You Did*, *Where You Stand*, and *What Could Be Better*.
4. **Enable `Strict Guard ON` → try `Ctrl+V`:** Show the blocked-paste warning banner, then submit the **Two-Pointer** solution → show **`OPTIMAL` (`TWO_POINTER_CONVERGING`)**.
5. **Open `/dag` (Mastery DAG):** Show `Two-Pointer Converging` turned green and `Sliding Window Optimization` unlocked with animated edges.
6. **Open `/profile`:** Show the full submission history with **`Verified (0 pastes)`** vs **`paste blocked`** badges, acceptance rate, and live MongoDB persistence (`mongosh`).
