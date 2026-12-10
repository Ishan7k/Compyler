import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Cpu,
  Network,
  GitBranch,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { demoLogin } from '../api/client';

export default function LandingPage({ currentUser, onAuthSuccess }) {
  const navigate = useNavigate();
  const [previewMode, setPreviewMode] = useState('brute'); // 'brute' | 'optimal'
  const [demoLoading, setDemoLoading] = useState(false);

  const handleTryDemo = async () => {
    if (currentUser) {
      navigate('/welcome');
      return;
    }
    setDemoLoading(true);
    try {
      const user = await demoLogin();
      await onAuthSuccess(user);
      navigate('/welcome');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#080a0f] text-slate-100 relative">
      {/* Subtle Ambient Radial Glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.16),transparent_65%)]" />
      {/* Hero Section */}
      <section className="relative max-w-6xl mx-auto px-6 pt-12 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-xs text-indigo-300 font-medium">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            Adaptive Java DSA Platform • Dual-Pipeline Judge
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Don't just pass test cases.{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Master the pattern.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Traditional judges treat an <span className="font-mono text-amber-300">O(n²)</span> brute-force loop
            and an <span className="font-mono text-emerald-300">O(n)</span> Two-Pointer solution identically.{' '}
            <strong className="text-white">Compyler</strong> pairs ephemeral Docker sandboxing with deterministic
            Java AST analysis to diagnose <em>how</em> you solved a problem and guide your next step on a
            prerequisite Pathway Tree.
          </p>

          <div className="flex items-center gap-3 flex-wrap pt-1">
            {currentUser ? (
              <Link
                to="/problems"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition"
              >
                Continue to Problems
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition"
                >
                  Sign In / Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={handleTryDemo}
                  disabled={demoLoading}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm font-semibold text-slate-200 transition cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  {demoLoading ? 'Starting Demo...' : 'Try Demo Student'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Interactive Dual-Pipeline Demo Card */}
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-800 pb-3">
            <div>
              <div className="text-xs font-semibold text-white">Interactive AST Preview</div>
              <div className="text-[11px] text-slate-400">Toggle two Java approaches for Two Sum</div>
            </div>
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setPreviewMode('brute')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  previewMode === 'brute'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Brute Force O(n²)
              </button>
              <button
                onClick={() => setPreviewMode('optimal')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  previewMode === 'optimal'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Two-Pointer O(n log n)
              </button>
            </div>
          </div>

          <pre className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
            {previewMode === 'brute'
              ? `for (int i = 0; i < nums.length; i++) {\n  for (int j = i + 1; j < nums.length; j++) {\n    if (nums[i] + nums[j] == target) return true;\n  }\n}`
              : `Arrays.sort(nums);\nint left = 0, right = nums.length - 1;\nwhile (left < right) {\n  int sum = nums[left] + nums[right];\n  if (sum == target) return true;\n  if (sum < target) left++; else right--;\n}`}
          </pre>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">
                Pipeline 1: Docker Sandbox
              </div>
              <div className="flex items-center gap-2 font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> AC (3/3 Passed)
              </div>
              <div className="text-[11px] text-slate-400">
                Normal judges stop here and treat both identically.
              </div>
            </div>

            <div
              className={`bg-slate-950 border rounded-xl p-3 space-y-1 ${
                previewMode === 'brute'
                  ? 'border-amber-500/40'
                  : 'border-emerald-500/40'
              }`}
            >
              <div className="text-[10px] uppercase text-slate-500 font-semibold">
                Pipeline 2: Compyler AST Engine
              </div>
              {previewMode === 'brute' ? (
                <>
                  <div className="flex items-center gap-1.5 font-bold text-amber-300">
                    <AlertTriangle className="w-4 h-4" /> SUBOPTIMAL • Nested Loop
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Flags O(n²) depth and guides you toward Two-Pointers.
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" /> OPTIMAL • Two-Pointer
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Marks concept Mastered &amp; unlocks Sliding Window!
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Architecture & Trust Pillars */}
      <section id="how-it-works" className="border-t border-slate-800/80 bg-slate-900/40 py-12 px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl font-bold text-white">Built for Honest, Deep DSA Mastery</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Every part of Compyler is transparent—no black-box AI grading, no misleading streak inflation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Ephemeral Docker Judge</h3>
              <p className="text-slate-400 leading-relaxed">
                Compiles and executes untrusted Java inside isolated Alpine containers capped at 1 vCPU, 256 MB RAM, no network, and 2s timeout.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
              <Network className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Deterministic Java AST</h3>
              <p className="text-slate-400 leading-relaxed">
                Uses Tree-sitter to classify 12 algorithmic patterns with line-number evidence and an on-demand Detailed Code Review drawer.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
              <GitBranch className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">12-Node Pathway Tree</h3>
              <p className="text-slate-400 leading-relaxed">
                Prerequisite-aware roadmap from Array Iteration and Prefix Sum to Backtracking, Memoization, and Bottom-Up DP.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
              <Lock className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Honesty &amp; Strict Guard</h3>
              <p className="text-slate-400 leading-relaxed">
                Calibrates your level via an honesty-pledged Skill Check and verifies genuine coding with Anti-Copy-Paste Strict Guard mode.
              </p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <div className="text-sm font-bold text-white">Ready to map your real coding level?</div>
                <div className="text-xs text-slate-400">
                  Sign in, take the honest 2-minute skill check, and follow your personalized DAG path.
                </div>
              </div>
            </div>
            <Link
              to={currentUser ? '/problems' : '/login'}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
            >
              {currentUser ? 'Go to Problems' : 'Start Your Journey'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
