import { Link } from 'react-router-dom';
import {
  Compass,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ClipboardCheck,
  GitBranch,
  CheckCircle2,
} from 'lucide-react';

export default function WelcomePage({ currentUser, dagStatus }) {
  const masteredCount = dagStatus.filter((n) => n.status === 'MASTERED').length;
  const totalCount = dagStatus.length || 12;
  const isAssessed = Boolean(currentUser?.quizCompleted);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-6 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-7 shadow-2xl space-y-6">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg">
            <Compass className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              Welcome, {currentUser?.name || currentUser?.userId || 'Coder'}!
            </h1>
            <p className="text-xs text-slate-400">
              Your personalized DSA learning space is ready.
            </p>
          </div>
        </div>

        {/* Honesty & Trust Pledge Card */}
        <div className="bg-indigo-950/30 border border-indigo-500/35 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Our Promise &amp; Honesty Commitment
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Compyler exists to build genuine problem-solving intuition—not inflated scores. When you write
            your own logic honestly (without copy-pasting solutions), our AST engine detects your real algorithmic
            habits and guides you step-by-step from brute force to optimal engineering.
          </p>
        </div>

        {/* Status Snapshot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1">
            <div className="text-slate-400">Calibrated Skill Level</div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              {currentUser?.skillLevel && currentUser.skillLevel !== 'Unassessed'
                ? `${currentUser.skillLevel} (${currentUser.quizScore}/${currentUser.quizTotal})`
                : 'Not Assessed Yet'}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1">
            <div className="text-slate-400">DAG Mastery Progress</div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {masteredCount} / {totalCount} Concepts Mastered
            </div>
          </div>
        </div>

        {/* Clear Next Actions */}
        <div className="space-y-2.5 pt-1">
          {!isAssessed ? (
            <>
              <Link
                to="/quiz"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-xs font-semibold text-white shadow-lg transition"
              >
                <span className="flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4" />
                  Take Honest Diagnostic Skill Check (Recommended First Step)
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/problems"
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition"
              >
                <span>Skip for now &amp; browse Problems</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3 flex-wrap">
              <Link
                to="/problems"
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
              >
                Go to Problems
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/dag"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition"
              >
                <GitBranch className="w-4 h-4 text-cyan-400" />
                View Pathway Tree
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
