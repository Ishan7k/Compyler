import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  LogOut,
  RotateCcw,
  ArrowRight,
  TrendingUp,
  Code2,
  X,
} from 'lucide-react';
import ActivityHeatmap from '../components/ActivityHeatmap';
import { formatPatternLabel } from '../utils/formatters';

const LEVEL_STYLE = {
  Unassessed: 'bg-white/[0.05] text-slate-300 border-white/[0.1]',
  Beginner: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
  Intermediate: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  Advanced: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
};

export default function ProfilePage({
  currentUser,
  dagStatus,
  submissions,
  onResetProgress,
  isResetting,
  onSignOut,
}) {
  const navigate = useNavigate();
  const [selectedSub, setSelectedSub] = useState(null);

  const masteredCount = dagStatus.filter((n) => n.status === 'MASTERED').length;
  const totalConcepts = dagStatus.length || 12;

  // Count unique problems solved only with a suboptimal approach (no OPTIMAL AC yet)
  const problemBestOutcome = {};
  for (const s of submissions) {
    if (s.verdict !== 'AC') continue;
    if (s.masteryOutcome === 'OPTIMAL') {
      problemBestOutcome[s.problemId] = 'OPTIMAL';
    } else if (!problemBestOutcome[s.problemId]) {
      problemBestOutcome[s.problemId] = s.masteryOutcome;
    }
  }
  const needsOptCount = Object.values(problemBestOutcome).filter(
    (outcome) => outcome === 'SUBOPTIMAL'
  ).length;

  const acCount = submissions.filter((s) => s.verdict === 'AC').length;
  const acceptanceRate =
    submissions.length > 0 ? Math.round((acCount / submissions.length) * 100) : 0;
  const strictVerifiedCount = submissions.filter(
    (s) => s.integrity?.strictMode && (s.integrity?.pasteAttempts || 0) === 0
  ).length;

  return (
    <div className="flex-1 overflow-y-auto bg-[#080a0f] p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Profile & Diagnostic Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-[#10131c] border border-white/[0.08] rounded-2xl p-5 flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-indigo-500/20">
                {(currentUser?.name || currentUser?.userId || 'S').charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <h1 className="text-lg font-bold text-white">
                  {currentUser?.name || 'Student'}
                </h1>
                <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                  <span className="flex items-center gap-1 font-mono">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    {currentUser?.userId}
                  </span>
                  {currentUser?.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      {currentUser.email}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onResetProgress}
                disabled={isResetting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-xs text-slate-300 transition cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                Reset Progress
              </button>
              <button
                onClick={() => {
                  onSignOut();
                  navigate('/login');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-300 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Diagnostic Level
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  LEVEL_STYLE[currentUser?.skillLevel || 'Unassessed']
                }`}
              >
                {currentUser?.skillLevel || 'Unassessed'}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              {currentUser?.quizCompleted
                ? `Last assessment score: ${currentUser.quizScore}/${currentUser.quizTotal}`
                : 'Take the honest 6-question skill check to calibrate your starting path.'}
            </div>
            <button
              onClick={() => navigate('/quiz')}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              {currentUser?.quizCompleted ? 'Retake Skill Check' : 'Start Skill Check'}
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Concepts Mastered
            </div>
            <div className="text-2xl font-bold text-white mt-1.5">
              {masteredCount} <span className="text-sm text-slate-500">/ {totalConcepts}</span>
            </div>
          </div>

          <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Needs Optimization
            </div>
            <div className="text-2xl font-bold text-amber-300 mt-1.5">{needsOptCount}</div>
          </div>

          <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Acceptance Rate
            </div>
            <div className="text-2xl font-bold text-cyan-300 mt-1.5">
              {acceptanceRate}%{' '}
              <span className="text-xs text-slate-500 font-normal">
                ({acCount}/{submissions.length})
              </span>
            </div>
          </div>

          <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Strict Verified
            </div>
            <div className="text-2xl font-bold text-indigo-300 mt-1.5">{strictVerifiedCount}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              Strict Guard ON &amp; 0 paste attempts
            </div>
          </div>
        </div>

        {/* Day-Wise Activity Dots Heatmap */}
        <ActivityHeatmap submissions={submissions} />

        {/* Submission History */}
        <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.07] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Recent Submissions</h2>
            <span className="text-xs text-slate-400">{submissions.length} total</span>
          </div>

          {submissions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No submissions yet.{' '}
              <Link to="/problems" className="text-indigo-400 hover:underline">
                Pick a problem to solve →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-[#0b0d14] text-slate-400 uppercase text-[11px]">
                    <th className="py-2.5 px-4">Problem</th>
                    <th className="py-2.5 px-4">Verdict</th>
                    <th className="py-2.5 px-4">Detected Pattern</th>
                    <th className="py-2.5 px-4">Outcome</th>
                    <th className="py-2.5 px-4">Integrity</th>
                    <th className="py-2.5 px-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {submissions.map((sub) => (
                    <tr key={sub.submissionId} className="hover:bg-white/[0.025] transition">
                      <td className="py-3 px-4 font-medium text-white">
                        <Link
                          to={`/solve/${sub.problemId}`}
                          className="inline-flex items-center gap-1 hover:text-indigo-400"
                        >
                          {sub.problemTitle}
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold ${
                            sub.verdict === 'AC'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {sub.verdict}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        <span className="font-medium text-slate-200">
                          {formatPatternLabel(sub.detectedPattern, sub.displayName)}
                        </span>{' '}
                        <span className="font-mono text-cyan-300">({sub.estimatedComplexity})</span>
                      </td>
                      <td className="py-3 px-4 text-slate-300 whitespace-nowrap">{sub.masteryOutcome}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {sub.integrity?.strictMode ? (
                          (sub.integrity.pasteAttempts || 0) === 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                              Verified (0 pastes)
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 whitespace-nowrap">
                              {sub.integrity.pasteAttempts} paste blocked
                            </span>
                          )
                        ) : (
                          <span className="text-slate-500">Standard</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-400 whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          {sub.code && (
                            <button
                              type="button"
                              onClick={() => setSelectedSub(sub)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[11px] text-indigo-300 cursor-pointer"
                            >
                              <Code2 className="w-3 h-3" /> Code
                            </button>
                          )}
                          <span>{new Date(sub.submittedAt).toLocaleString()}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Submission Code Preview Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl bg-[#10131c] border border-white/[0.1] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">{selectedSub.problemTitle}</h3>
                <p className="text-[11px] text-slate-400">
                  {selectedSub.verdict} ({selectedSub.passedCount}/{selectedSub.totalCount}) •{' '}
                  {formatPatternLabel(selectedSub.detectedPattern, selectedSub.displayName)} (
                  {selectedSub.estimatedComplexity})
                  {selectedSub.timeSec != null ? ` • ${selectedSub.timeSec}s` : ''}
                </p>
              </div>
              <button
                onClick={() => setSelectedSub(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-3">
              <p className="text-xs text-slate-300 bg-[#0b0d14] border border-white/[0.06] rounded-xl p-3">
                {selectedSub.feedback}
              </p>
              <pre className="bg-[#07090e] border border-white/[0.06] rounded-xl p-4 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
                {selectedSub.code}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
