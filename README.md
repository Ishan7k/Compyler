# Compyler: Compass Your Coding Journey

[![Academic Track](https://img.shields.io/badge/Academic-SPPU%20Final%20Year%20Project-blue.svg)](https://github.com/Ishan7k/Compyler-)
[![Architecture](https://img.shields.io/badge/Architecture-Dual--Pipeline%20Judge-orange.svg)](https://github.com/Ishan7k/Compyler-)
[![Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20Docker%20%2B%20Tree--sitter-indigo.svg)](https://github.com/Ishan7k/Compyler-)

> An adaptive Java online judge pairing **ephemeral Docker sandboxed execution** with **deterministic Tree-sitter Abstract Syntax Tree (AST) pattern recognition** to deliver prerequisite-aware Data Structures & Algorithms tutoring.

---

## Problem Overview

Traditional online judges evaluate submissions purely via black-box input/output matching. An optimal $O(n)$ Two-Pointer solution and a suboptimal $O(n^2)$ brute-force loop both receive an identical **Accepted** verdict if test cases are loose.

**Compyler** decouples code evaluation into two simultaneous pathways (`Promise.all` in `POST /api/submit`):

1. **Functional Correctness Pipeline:** Executes untrusted Java submissions inside an ephemeral cgroups-capped Docker container (`1.0 vCPU`, `256 MB RAM`, `--network=none`, `--pids-limit=64`, `2.0s` timeout), with configurable Judge0 Cloud and local JDK fallbacks, returning `AC`, `WA`, `TLE`, `MLE`, `CE`, or `RE`.
2. **Structural Pattern Pipeline:** Parses submitted Java code using **Tree-sitter (`tree-sitter-java`)** to deterministically classify algorithmic techniques—invariant to variable names or formatting—returning line-number AST evidence, estimated complexity, and an on-demand **Detailed Code Review**.

```mermaid
flowchart LR
    UI["Multi-Page React + Monaco + React Flow UI"] -->|POST /api/submit| API["Express Dual-Pipeline API"]
    API --> P1["Pipeline 1: Ephemeral Docker Sandbox"]
    API --> P2["Pipeline 2: Tree-sitter Java AST Analyzer"]
    P1 -->|AC / WA / TLE / MLE / CE / RE| EVAL["Mastery & DAG Evaluator"]
    P2 -->|Pattern + Complexity + Evidence + Review| EVAL
    EVAL -->|Update Mastery & Unlock Topics| DB["MongoDB (Mongoose) / JSON Fallback"]
    EVAL -->|Verdict + AST Review + Next Topic| UI
```

---

## Key Features

- **Multi-Page Learning Flow:** Dedicated Landing (`/`), Auth (`/login`), Trust & Honesty Welcome (`/welcome`), Diagnostic Skill Check (`/quiz`), Problem Explorer (`/problems`), Resizable Split-Pane Coding Lab (`/solve/:problemId`), 12-Concept Mastery DAG (`/dag`), and User Profile (`/profile`).
- **Diagnostic Onboarding Quiz:** Evaluates Java syntax, complexity, and DSA readiness under an honesty disclaimer to calibrate each student's starting level (`Beginner`, `Intermediate`, `Advanced`).
- **Strict Guard (Anti-Copy-Paste Assessment Mode):** Optional editor guard that blocks paste shortcuts/events (`Ctrl+V`, DOM `paste`, context menu) and records paste/tab-switch integrity telemetry per submission.
- **On-Demand Detailed Code Review:** Slides open a deterministic 3-part breakdown (*What You Did*, *Where You Stand*, *What Could Be Better*) tailored to the detected AST pattern and problem target.
- **MongoDB + JWT Authentication:** Secure registration, login, and one-click Demo Student (`student_01`) session handling via `bcryptjs` and `jsonwebtoken`.

---

## Repository Structure

```text
HK_Compyler/
├── analyzer/                  # Deterministic Java AST Parser & Prerequisite DAG Engine
│   ├── dag_definition.json    # 12-node DSA concept prerequisite graph
│   ├── src/
│   │   ├── astAnalyzer.js     # Tree-sitter Java AST feature & 12-pattern classifier
│   │   ├── dagEngine.js       # Mastery state machine & adaptive recommender
│   │   ├── reviewGenerator.js # Deterministic 3-part Detailed Code Review generator
│   │   └── index.js
│   └── test/runTests.js       # 14 automated AST, DAG & review unit tests
├── backend/                   # Express API, Auth, MongoDB Models & Execution Runners
│   ├── data/
│   │   ├── problems.json      # 12 curated Java DSA problems across all DAG nodes
│   │   └── quizQuestions.json # 6-question Diagnostic Onboarding Quiz
│   ├── src/
│   │   ├── config/db.js       # Mongoose connector with graceful JSON store fallback
│   │   ├── middleware/auth.js # JWT verification middleware
│   │   ├── models/            # User & Submission Mongoose schemas
│   │   ├── routes/            # /api/auth, /api/quiz, and /api Dual-Pipeline routes
│   │   ├── services/          # dockerRunner, judge0Service, localRunner, javaHarness
│   │   └── server.js
│   └── test/apiTest.js        # Automated API, JWT, Quiz & Dual-Pipeline tests
├── docker/
│   └── Dockerfile             # Alpine JDK 22 non-root sandbox image
└── frontend/                  # React (Vite) + Tailwind CSS + Monaco + React Flow
    └── src/
        ├── api/client.js      # Axios client with JWT interceptor
        ├── components/        # Navbar, ProblemDescriptionPane, DualPipelinePanel, DagGraphView, DetailedReviewDrawer
        └── pages/             # LandingPage, LoginPage, WelcomePage, QuizPage, ProblemsPage, SolvePage, ProfilePage
```

---

## Supported AST Patterns & 12-Node Prerequisite DAG

| DAG Node ID | Concept | Prerequisites | Detected Optimal Pattern | Est. Complexity |
| :--- | :--- | :--- | :--- | :--- |
| `arrays_iteration` | Basic Array Iteration | `—` | `BASIC_ARRAY_ITERATION` | $O(n)$ |
| `prefix_sum` | Prefix Sum Accumulation | `arrays_iteration` | `PREFIX_SUM` | $O(n)$ |
| `two_pointers` | Two-Pointer Converging | `arrays_iteration` | `TWO_POINTER_CONVERGING` | $O(n)$ / $O(n \log n)$ |
| `sliding_window` | Sliding Window Optimization | `two_pointers` | `SLIDING_WINDOW` | $O(n)$ |
| `binary_search` | Binary Search | `arrays_iteration` | `BINARY_SEARCH` | $O(\log n)$ |
| `hash_lookup` | Hashing ($O(1)$ Lookup) | `arrays_iteration` | `HASH_LOOKUP_SINGLE_PASS` | $O(n)$ |
| `stack_basics` | Stack & LIFO Traversal | `arrays_iteration` | `STACK_LINEAR` | $O(n)$ |
| `greedy_sorting` | Sorting & Greedy Choice | `arrays_iteration` | `GREEDY_SORTING` | $O(n \log n)$ |
| `recursion_basics` | Direct Recursion | `—` | `RECURSION_DIRECT` | $O(2^n)$ |
| `backtracking` | Backtracking (Decision Tree) | `recursion_basics` | `BACKTRACKING` | $O(2^n)$ |
| `memoization_dp` | Memoization (Top-Down DP) | `recursion_basics` | `MEMOIZATION_DP` | $O(n)$ |
| `tabulation_dp` | Tabulation (Bottom-Up DP) | `memoization_dp`, `arrays_iteration` | `TABULATION_DP` | $O(n)$ |

---

## Local Setup & Running

### Prerequisites
- Node.js v20+
- MongoDB Server (optional—falls back to local JSON store if unavailable)
- Docker Desktop (for `EXECUTION_MODE=docker`) or JDK 17+ / 22+ (for `EXECUTION_MODE=local`)

### 1. Install Dependencies
```bash
cd analyzer && npm install
cd ../backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment & Build Docker Sandbox
```bash
# Copy backend/.env.example -> backend/.env and adjust MONGODB_URI / EXECUTION_MODE
docker build -t compyler-java-runner ./docker
```

### 3. Run Backend & Frontend (2 Terminals)
```bash
# Terminal 1 (Port 5000)
cd backend
npm start

# Terminal 2 (Port 5173)
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Automated Tests

```bash
# AST Analyzer & DAG Engine (14 unit tests)
cd analyzer && npm test

# Express API, JWT Auth, Quiz & Dual-Pipeline
cd backend && npm test
```
