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
} from 'lucide-react';

const LEVEL_STYLE = {
  Unassessed: 'bg-slate-800 text-slate-300 border-slate-700',
  Beginner: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  Intermediate: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  Advanced: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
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

  const masteredCount = dagStatus.filter((n) => n.status === 'MASTERED').length;
  const totalConcepts = dagStatus.length || 12;
  const needsOptCount = dagStatus.filter((n) => n.status === 'NEEDS_OPTIMIZATION').length;
  const acCount = submissions.filter((s) => s.verdict === 'AC').length;
  const acceptanceRate =
    submissions.length > 0 ? Math.round((acCount / submissions.length) * 100) : 0;
  const strictVerifiedCount = submissions.filter(
    (s) => s.integrity?.strictMode && (s.integrity?.pasteAttempts || 0) === 0
  ).length;

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* User Card + Skill Calibration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-xl font-bold text-white shadow-lg">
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
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                Reset Progress
              </button>
              <button
                onClick={() => {
                  onSignOut();
                  navigate('/login');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-300 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Skill Check Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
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
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              {currentUser?.quizCompleted ? 'Retake Skill Check' : 'Start Skill Check'}
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Concepts Mastered
            </div>
            <div className="text-2xl font-bold text-white mt-1">
              {masteredCount} <span className="text-sm text-slate-500">/ {totalConcepts}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Needs Optimization
            </div>
            <div className="text-2xl font-bold text-amber-300 mt-1">{needsOptCount}</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-400">Acceptance Rate</div>
            <div className="text-2xl font-bold text-cyan-300 mt-1">
              {acceptanceRate}%{' '}
              <span className="text-xs text-slate-500 font-normal">
                ({acCount}/{submissions.length})
              </span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Strict Verified
            </div>
            <div className="text-2xl font-bold text-indigo-300 mt-1">{strictVerifiedCount}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              Strict Guard ON &amp; 0 paste attempts
            </div>
          </div>
        </div>

        {/* Submission History */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Recent Submissions</h2>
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
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase text-[11px]">
                  <th className="py-2.5 px-4">Problem</th>
                  <th className="py-2.5 px-4">Verdict</th>
                  <th className="py-2.5 px-4">Detected Pattern</th>
                  <th className="py-2.5 px-4">Outcome</th>
                  <th className="py-2.5 px-4">Integrity</th>
                  <th className="py-2.5 px-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {submissions.map((sub) => (
                  <tr key={sub.submissionId} className="hover:bg-slate-800/35">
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
                        className={`px-2 py-0.5 rounded font-bold ${
                          sub.verdict === 'AC'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {sub.verdict}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">
                      {sub.detectedPattern} ({sub.estimatedComplexity})
                    </td>
                    <td className="py-3 px-4 text-slate-300">{sub.masteryOutcome}</td>
                    <td className="py-3 px-4">
                      {sub.integrity?.strictMode ? (
                        (sub.integrity.pasteAttempts || 0) === 0 ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            Verified (0 pastes)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {sub.integrity.pasteAttempts} paste blocked
                          </span>
                        )
                      ) : (
                        <span className="text-slate-500">Standard</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400">
                      {new Date(sub.submittedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
