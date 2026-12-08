const assert = require('assert');
const axios = require('axios');
const app = require('../src/server');

async function runTests() {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Health & catalog checks
    const health = await axios.get(`${baseUrl}/health`);
    assert.strictEqual(health.data.ok, true);
    assert.ok(['judge0', 'docker', 'local'].includes(health.data.executionMode));
    console.log(`PASS: 1. GET /api/health (mode=${health.data.executionMode}, db=${health.data.database})`);

    // Ensure sandboxed automated tests execute Java via local JDK if Docker isn't reachable in test env
    if (process.env.EXECUTION_MODE === 'docker') {
      process.env.EXECUTION_MODE = 'local';
    }

    const problemsRes = await axios.get(`${baseUrl}/problems`);
    assert.strictEqual(problemsRes.data.problems.length, 12);
    console.log('PASS: 2. GET /api/problems (12 seeded problems)');

    // 2. JWT Auth checks (Demo + Protected /me + Register + Login)
    let unauthStatus = null;
    try {
      await axios.get(`${baseUrl}/auth/me`);
    } catch (e) {
      unauthStatus = e.response?.status;
    }
    assert.strictEqual(unauthStatus, 401);

    const demoAuth = await axios.post(`${baseUrl}/auth/demo`);
    assert.ok(demoAuth.data.token);
    assert.strictEqual(demoAuth.data.user.userId, 'student_01');
    const authHeaders = { Authorization: `Bearer ${demoAuth.data.token}` };

    const meRes = await axios.get(`${baseUrl}/auth/me`, { headers: authHeaders });
    assert.strictEqual(meRes.data.user.userId, 'student_01');
    console.log('PASS: 3. JWT Auth (/auth/demo, /auth/me, 401 guard)');

    const testEmail = `test_${Date.now()}@compyler.dev`;
    const regRes = await axios.post(`${baseUrl}/auth/register`, {
      name: 'Test Student',
      email: testEmail,
      password: 'password123',
    });
    assert.strictEqual(regRes.status, 201);
    assert.ok(regRes.data.token);

    const loginRes = await axios.post(`${baseUrl}/auth/login`, {
      email: testEmail,
      password: 'password123',
    });
    assert.ok(loginRes.data.token);
    assert.strictEqual(loginRes.data.user.email, testEmail);
    console.log('PASS: 4. JWT Register & Login');

    // Reset demo user before dual-pipeline testing
    await axios.post(`${baseUrl}/user/reset`, {}, { headers: authHeaders });

    // 2b. Diagnostic Quiz & Honesty Disclaimer checks
    const quizRes = await axios.get(`${baseUrl}/quiz`);
    assert.ok(quizRes.data.disclaimer?.title);
    assert.strictEqual(quizRes.data.questions.length, 6);
    assert.strictEqual(quizRes.data.questions[0].correctIndex, undefined);

    let quizRejectStatus = null;
    try {
      await axios.post(
        `${baseUrl}/quiz/submit`,
        { answers: { q1: 2 }, acknowledgedHonesty: false },
        { headers: authHeaders }
      );
    } catch (e) {
      quizRejectStatus = e.response?.status;
    }
    assert.strictEqual(quizRejectStatus, 400);

    const quizSubmitRes = await axios.post(
      `${baseUrl}/quiz/submit`,
      {
        acknowledgedHonesty: true,
        answers: { q1: 2, q2: 2, q3: 1, q4: 2, q5: 1, q6: 1 },
      },
      { headers: authHeaders }
    );
    assert.strictEqual(quizSubmitRes.data.score, 6);
    assert.strictEqual(quizSubmitRes.data.skillLevel, 'Advanced');
    assert.strictEqual(quizSubmitRes.data.recommendedStartTopic, 'recursion_basics');
    assert.strictEqual(quizSubmitRes.data.user.quizCompleted, true);
    console.log('PASS: 4b. Diagnostic Quiz (disclaimer guard + 6/6 Advanced calibration)');

    // Reset again so DAG starts fresh for Dual-Pipeline tests
    await axios.post(`${baseUrl}/user/reset`, {}, { headers: authHeaders });

    const dagInitial = await axios.get(`${baseUrl}/dag`, { headers: authHeaders });
    assert.strictEqual(dagInitial.data.dagStatus.length, 12);
    console.log('PASS: 5. GET /api/dag');

    // 3. Dual-Pipeline Submit: Brute Force Two Sum -> AC + SUBOPTIMAL
    const bruteForceCode = `
      import java.util.*;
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

    const bfRes = await axios.post(
      `${baseUrl}/submit`,
      {
        problemId: 'arr_01',
        code: bruteForceCode,
        integrity: { strictMode: true, pasteAttempts: 0, tabSwitches: 0 },
      },
      { headers: authHeaders }
    );

    assert.strictEqual(bfRes.data.functional.verdict, 'AC');
    assert.strictEqual(bfRes.data.functional.passedCount, 3);
    assert.strictEqual(bfRes.data.structural.patternId, 'BRUTE_FORCE_NESTED_LOOP');
    assert.strictEqual(bfRes.data.mastery.outcome, 'SUBOPTIMAL');
    assert.ok(bfRes.data.detailedReview?.whatYouDid?.length >= 1);
    assert.ok(bfRes.data.detailedReview?.whatCouldBeBetter?.length >= 1);
    assert.strictEqual(bfRes.data.integrity?.strictMode, true);
    console.log(`PASS: 6. POST /api/submit [${bfRes.data.functional.runner}] (AC + BRUTE_FORCE_NESTED_LOOP -> SUBOPTIMAL + Review + Integrity)`);

    // 4. Dual-Pipeline Submit: Two-Pointer Converging -> AC + OPTIMAL
    const twoPointerCode = `
      import java.util.*;
      class Solution {
        public boolean hasPair(int[] nums, int target) {
          Arrays.sort(nums);
          int left = 0;
          int right = nums.length - 1;
          while (left < right) {
            int sum = nums[left] + nums[right];
            if (sum == target) return true;
            if (sum < target) left++;
            else right--;
          }
          return false;
        }
      }
    `;

    const tpRes = await axios.post(
      `${baseUrl}/submit`,
      { problemId: 'arr_01', code: twoPointerCode },
      { headers: authHeaders }
    );

    assert.strictEqual(tpRes.data.functional.verdict, 'AC');
    assert.strictEqual(tpRes.data.functional.passedCount, 3);
    assert.strictEqual(tpRes.data.structural.patternId, 'TWO_POINTER_CONVERGING');
    assert.strictEqual(tpRes.data.mastery.outcome, 'OPTIMAL');
    const slidingWindow = tpRes.data.mastery.dagStatus.find((n) => n.id === 'sliding_window');
    assert.strictEqual(slidingWindow.status, 'UNLOCKED');
    console.log(`PASS: 7. POST /api/submit [${tpRes.data.functional.runner}] (AC + TWO_POINTER_CONVERGING -> OPTIMAL & unlocks sliding_window)`);

    // 5. Wrong Answer check
    const waCode = `
      class Solution {
        public boolean hasPair(int[] nums, int target) {
          return false;
        }
      }
    `;
    const waRes = await axios.post(
      `${baseUrl}/submit`,
      { problemId: 'arr_01', code: waCode },
      { headers: authHeaders }
    );
    assert.strictEqual(waRes.data.functional.verdict, 'WA');
    assert.strictEqual(waRes.data.mastery.outcome, 'FAILED_FUNCTIONAL');
    console.log('PASS: 8. POST /api/submit (WA check)');

    // 6. Submissions history & reset
    const subsRes = await axios.get(`${baseUrl}/submissions`, { headers: authHeaders });
    assert.strictEqual(subsRes.data.submissions.length, 3);
    console.log('PASS: 9. GET /api/submissions (3 recorded submissions)');

    await axios.post(`${baseUrl}/user/reset`, {}, { headers: authHeaders });
    console.log('PASS: 10. POST /api/user/reset (clean state restored)');

    console.log('\nAll Stage 4 backend, JWT Auth, and Dual-Pipeline tests passed!');
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('Backend test failed:', err.response?.data || err);
  process.exit(1);
});
