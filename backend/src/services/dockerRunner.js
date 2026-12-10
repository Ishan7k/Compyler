const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { buildRunnableJavaSource, evaluateTestOutputs } = require('./javaHarness');

function resolveDockerBinary() {
  if (process.env.DOCKER_BIN && fs.existsSync(process.env.DOCKER_BIN)) {
    return process.env.DOCKER_BIN;
  }

  if (process.platform === 'win32') {
    const candidates = [
      'C:\\Program Files\\Docker\\Docker\\resources\\bin\\docker.exe',
      path.join(
        process.env.LOCALAPPDATA || '',
        'Programs',
        'DockerDesktop',
        'resources',
        'bin',
        'docker.exe'
      ),
      path.join(
        process.env.LOCALAPPDATA || '',
        'Programs',
        'Docker',
        'Docker',
        'resources',
        'bin',
        'docker.exe'
      ),
    ];
    for (const candidate of candidates) {
      if (candidate && fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return 'docker';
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
 * Executes untrusted Java code inside a single ephemeral cgroups-capped Docker container:
 * - 1.0 vCPU (--cpus=1.0)
 * - 256 MB RAM (--memory=256m)
 * - Network disabled (--network=none)
 * - Process cap (--pids-limit=64)
 * - 2.0s execution timeout via `timeout 2` inside container
 * Combines `javac` + `timeout 2 java` in one container while preserving distinct CE/TLE/MLE/RE/WA/AC verdicts.
 */
async function executeWithDocker({ studentCode, problem, testCases }) {
  const dockerCmd = resolveDockerBinary();
  const image = process.env.DOCKER_JAVA_IMAGE || 'compyler-java-runner';
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'compyler-docker-'));
  const sourcePath = path.join(tempDir, 'Main.java');

  try {
    const runnableSource = buildRunnableJavaSource(studentCode, problem, testCases);
    fs.writeFileSync(sourcePath, runnableSource, 'utf-8');

    const shellScript =
      'javac Main.java 2>compile.err || { echo "__COMPYLER_COMPILE_ERR__"; cat compile.err >&2; exit 200; }; timeout 2 java -Xmx256m Main';

    const dockerArgs = [
      'run',
      '--rm',
      '--network=none',
      '--memory=256m',
      '--cpus=1.0',
      '--pids-limit=64',
      '-v',
      `${tempDir}:/sandbox`,
      image,
      'sh',
      '-c',
      shellScript,
    ];

    const runResult = await execFilePromise(dockerCmd, dockerArgs, {
      timeout: 20000,
    });

    if (runResult.error) {
      if (runResult.error.code === 'ENOENT') {
        throw new Error(
          'Docker CLI executable not found. Ensure Docker Desktop is installed or set DOCKER_BIN in .env.'
        );
      }

      const combinedErr = `${runResult.stderr || ''}\n${runResult.error.message || ''}`;
      if (
        /dockerDesktopLinuxEngine|Cannot connect to the Docker daemon|is the docker daemon running|manually paused|error during connect|Error response from daemon/i.test(
          combinedErr
        )
      ) {
        throw new Error('Docker Desktop daemon is unavailable or paused.');
      }

      const code = runResult.error.code;
      const isCompileError =
        code === 200 || runResult.stdout.includes('__COMPYLER_COMPILE_ERR__');

      if (isCompileError) {
        return {
          runner: 'docker',
          verdict: 'CE',
          judge0Status: 'Compilation Error',
          timeSec: runResult.elapsedSec,
          memoryKb: null,
          compileOutput: (runResult.stderr || runResult.error.message).trim(),
          stderr: null,
          allPassed: false,
          passedCount: 0,
          totalCount: testCases.length,
          results: [],
          userLogs: [],
        };
      }

      const isTimeout = Boolean(runResult.error.killed) || code === 124 || code === 143;
      const isOom = (runResult.stderr || '').includes('OutOfMemoryError') || code === 137;
      const verdict = isTimeout ? 'TLE' : isOom ? 'MLE' : 'RE';

      return {
        runner: 'docker',
        verdict,
        judge0Status: isTimeout
          ? 'Time Limit Exceeded'
          : isOom
            ? 'Memory Limit Exceeded'
            : 'Runtime Error',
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
      runner: 'docker',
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
  executeWithDocker,
};
