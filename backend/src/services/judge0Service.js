const axios = require('axios');
const { buildRunnableJavaSource, evaluateTestOutputs } = require('./javaHarness');
const { executeWithLocalJdk } = require('./localRunner');
const { executeWithDocker } = require('./dockerRunner');

const toBase64 = (str) => Buffer.from(str || '', 'utf-8').toString('base64');
const fromBase64 = (b64) => (b64 ? Buffer.from(b64, 'base64').toString('utf-8') : '');

/**
 * Maps Judge0 status IDs to standardized online-judge verdicts.
 */
function mapJudge0Verdict(statusId, allTestCasesPassed) {
  if (statusId === 3) {
    return allTestCasesPassed ? 'AC' : 'WA';
  }
  if (statusId === 5) return 'TLE';
  if (statusId === 6) return 'CE';
  if (statusId >= 7 && statusId <= 12) return 'RE';
  return 'IE';
}

/**
 * Executes Java code against test cases using Judge0 Cloud (or configured Judge0 endpoint).
 */
async function executeWithJudge0({ studentCode, problem, testCases }) {
  const baseUrl = (process.env.JUDGE0_BASE_URL || 'https://ce.judge0.com').replace(/\/+$/, '');
  const languageId = Number(process.env.JUDGE0_JAVA_LANGUAGE_ID || 62);
  const timeoutMs = Number(process.env.JUDGE0_TIMEOUT_MS || 15000);

  const runnableSource = buildRunnableJavaSource(studentCode, problem, testCases);

  const headers = { 'Content-Type': 'application/json' };
  if (process.env.JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY;
  }

  const payload = {
    language_id: languageId,
    source_code: toBase64(runnableSource),
    stdin: toBase64(''),
    cpu_time_limit: 2.0,
    memory_limit: 256000,
  };

  const url = `${baseUrl}/submissions?base64_encoded=true&wait=true`;

  const response = await axios.post(url, payload, {
    headers,
    timeout: timeoutMs,
  });

  const data = response.data || {};
  const statusId = data.status?.id;
  const statusDescription = data.status?.description || 'Unknown';
  const stdout = fromBase64(data.stdout);
  const stderr = fromBase64(data.stderr);
  const compileOutput = fromBase64(data.compile_output);

  let testReport = {
    allPassed: false,
    passedCount: 0,
    totalCount: testCases.length,
    results: [],
    userLogs: [],
  };

  if (statusId === 3) {
    testReport = evaluateTestOutputs(stdout, testCases);
  }

  const verdict = mapJudge0Verdict(statusId, testReport.allPassed);

  return {
    runner: 'judge0',
    verdict,
    judge0Status: statusDescription,
    timeSec: data.time ? Number(data.time) : null,
    memoryKb: data.memory ? Number(data.memory) : null,
    compileOutput: compileOutput.trim() || null,
    stderr: stderr.trim() || null,
    ...testReport,
  };
}

/**
 * Unified runner entry point.
 * Supports:
 * - EXECUTION_MODE=judge0 (tries Judge0; if JUDGE0_FALLBACK_LOCAL=true, falls back to local JDK on 5xx/network outage)
 * - EXECUTION_MODE=local (runs directly via local JDK with -Xmx256m and 2.0s timeout)
 */
async function executeJavaSubmission({ studentCode, problem, testCases }) {
  const mode = (process.env.EXECUTION_MODE || 'judge0').toLowerCase();
  const fallbackLocal = String(process.env.JUDGE0_FALLBACK_LOCAL || 'true').toLowerCase() === 'true';

  if (mode === 'local') {
    return executeWithLocalJdk({ studentCode, problem, testCases });
  }

  if (mode === 'docker') {
    try {
      return await executeWithDocker({ studentCode, problem, testCases });
    } catch (err) {
      if (fallbackLocal) {
        console.warn(`Docker unavailable (${err.message}); falling back to local JDK runner.`);
        const localRes = await executeWithLocalJdk({ studentCode, problem, testCases });
        return {
          ...localRes,
          runner: 'local-jdk-fallback',
          fallbackReason: err.message,
        };
      }
      throw err;
    }
  }

  if (mode === 'judge0') {
    try {
      return await executeWithJudge0({ studentCode, problem, testCases });
    } catch (err) {
      const status = err.response?.status;
      const isOutageOrNetwork = !status || status >= 500 || status === 429;
      if (fallbackLocal && isOutageOrNetwork) {
        console.warn(`Judge0 unavailable (${status || err.code || err.message}); falling back to local JDK runner.`);
        const localRes = await executeWithLocalJdk({ studentCode, problem, testCases });
        return {
          ...localRes,
          runner: 'local-jdk-fallback',
          fallbackReason: status ? `Judge0 HTTP ${status}` : err.message,
        };
      }
      throw err;
    }
  }

  throw new Error(`Unsupported EXECUTION_MODE "${mode}". Supported: "judge0", "docker", "local".`);
}

module.exports = {
  executeJavaSubmission,
  executeWithJudge0,
  executeWithDocker,
  executeWithLocalJdk,
  mapJudge0Verdict,
};
