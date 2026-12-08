const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { buildRunnableJavaSource, evaluateTestOutputs } = require('./javaHarness');

/**
 * Resolves javac/java executable paths, preferring explicit JAVA_BIN_DIR or JDK 22 on Windows
 * to avoid Oracle javapath symlink hangs.
 */
function resolveJavaBinaries() {
  const configuredDir = process.env.JAVA_BIN_DIR;
  if (configuredDir && fs.existsSync(path.join(configuredDir, 'javac.exe'))) {
    return {
      javac: path.join(configuredDir, 'javac.exe'),
      java: path.join(configuredDir, 'java.exe'),
    };
  }

  const windowsJavaRoot = 'C:\\Program Files\\Java';
  if (process.platform === 'win32' && fs.existsSync(windowsJavaRoot)) {
    const jdks = fs
      .readdirSync(windowsJavaRoot)
      .filter((d) => d.toLowerCase().startsWith('jdk'))
      .sort()
      .reverse();
    for (const jdk of jdks) {
      const binDir = path.join(windowsJavaRoot, jdk, 'bin');
      const javacPath = path.join(binDir, 'javac.exe');
      const javaPath = path.join(binDir, 'java.exe');
      if (fs.existsSync(javacPath) && fs.existsSync(javaPath)) {
        return { javac: javacPath, java: javaPath };
      }
    }
  }

  return { javac: 'javac', java: 'java' };
}

function execFilePromise(cmd, args, options) {
  return new Promise((resolve) => {
    const start = Date.now();
    execFile(cmd, args, options, (error, stdout, stderr) => {
      resolve({
        error,
        stdout: stdout || '',
        stderr: stderr || '',
        elapsedSec: Number(((Date.now() - start) / 1000).toFixed(3)),
      });
    });
  });
}

/**
 * Executes Java code locally in an isolated temp folder with -Xmx256m and a 2.0s timeout.
 */
async function executeWithLocalJdk({ studentCode, problem, testCases }) {
  const { javac, java } = resolveJavaBinaries();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'compyler-run-'));
  const sourcePath = path.join(tempDir, 'Main.java');

  try {
    const runnableSource = buildRunnableJavaSource(studentCode, problem, testCases);
    fs.writeFileSync(sourcePath, runnableSource, 'utf-8');

    const compileResult = await execFilePromise(javac, ['Main.java'], {
      cwd: tempDir,
      timeout: 10000,
    });

    if (compileResult.error) {
      return {
        runner: 'local-jdk',
        verdict: 'CE',
        judge0Status: 'Compilation Error',
        timeSec: compileResult.elapsedSec,
        memoryKb: null,
        compileOutput: (compileResult.stderr || compileResult.stdout || compileResult.error.message).trim(),
        stderr: null,
        allPassed: false,
        passedCount: 0,
        totalCount: testCases.length,
        results: [],
        userLogs: [],
      };
    }

    const runResult = await execFilePromise(java, ['-Xmx256m', 'Main'], {
      cwd: tempDir,
      timeout: 2000,
    });

    if (runResult.error) {
      const isTimeout = Boolean(runResult.error.killed);
      return {
        runner: 'local-jdk',
        verdict: isTimeout ? 'TLE' : 'RE',
        judge0Status: isTimeout ? 'Time Limit Exceeded' : 'Runtime Error',
        timeSec: runResult.elapsedSec,
        memoryKb: null,
        compileOutput: null,
        stderr: (runResult.stderr || runResult.error.message).trim(),
        allPassed: false,
        passedCount: 0,
        totalCount: testCases.length,
        results: [],
        userLogs: [],
      };
    }

    const testReport = evaluateTestOutputs(runResult.stdout, testCases);
    const verdict = testReport.allPassed ? 'AC' : 'WA';

    return {
      runner: 'local-jdk',
      verdict,
      judge0Status: verdict === 'AC' ? 'Accepted' : 'Wrong Answer',
      timeSec: runResult.elapsedSec,
      memoryKb: null,
      compileOutput: null,
      stderr: runResult.stderr.trim() || null,
      ...testReport,
    };
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

module.exports = {
  executeWithLocalJdk,
};
