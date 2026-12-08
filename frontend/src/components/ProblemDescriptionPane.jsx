import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, History, CheckCircle2, AlertTriangle, Circle } from 'lucide-react';

const DIFFICULTY_STYLES = {
  Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Hard: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
};

function StatusBadge({ status }) {
  if (status === 'MASTERED') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
        <CheckCircle2 className="w-3 h-3" /> Mastered
      </span>
    );
  }
  if (status === 'NEEDS_OPTIMIZATION') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-500/15 text-amber-300 border border-amber-500/30">
        <AlertTriangle className="w-3 h-3" /> Suboptimal
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-slate-800 text-slate-300 border border-slate-700">
      <Circle className="w-3 h-3 text-cyan-400" /> {status === 'LOCKED' ? 'Locked' : 'Unlocked'}
    </span>
  );
}

export default function ProblemDescriptionPane({ problem, dagStatus, submissions }) {
  const [subTab, setSubTab] = useState('description');

  const nodeStatus =
    dagStatus.find((n) => n.id === problem?.dagNodeId)?.status || 'UNLOCKED';
  const problemSubs = submissions.filter(
    (s) => s.problemId === problem?.problemId
  );

  return (
    <aside className="flex flex-col h-full bg-slate-900 overflow-hidden">
      {/* Top Bar */}
      <div className="h-11 px-3 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/90 shrink-0">
        <Link
          to="/problems"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Problems
        </Link>

        <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800">
          <button
            onClick={() => setSubTab('description')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
              subTab === 'description'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            Description
          </button>
          <button
            onClick={() => setSubTab('submissions')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
              subTab === 'submissions'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3 h-3" />
            Submissions ({problemSubs.length})
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
        {!problem ? (
          <p className="text-slate-400 text-xs">Problem not found.</p>
        ) : subTab === 'description' ? (
          <>
            <div className="space-y-2">
              <h1 className="text-lg font-bold text-white leading-snug">{problem.title}</h1>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] border ${
                    DIFFICULTY_STYLES[problem.difficulty]
                  }`}
                >
                  {problem.difficulty}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-800 text-slate-300 border border-slate-700">
                  {problem.topic}
                </span>
                <StatusBadge status={nodeStatus} />
              </div>
            </div>

            <p className="text-slate-300 leading-relaxed text-[13px]">
              {problem.description}
            </p>

            {problem.constraints?.length > 0 && (
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Constraints
                </h3>
                <ul className="space-y-1 text-xs font-mono text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800">
                  {problem.constraints.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Sample Test Cases
              </h3>
              <div className="space-y-2">
                {problem.testCases.map((tc, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 font-mono text-xs space-y-1"
                  >
                    <div className="text-slate-400">
                      Case {idx + 1}:{' '}
                      <span className="text-slate-200">{JSON.stringify(tc.input)}</span>
                    </div>
                    <div className="text-slate-400">
                      Expected:{' '}
                      <span className="text-emerald-400">{tc.expectedOutput}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {problem.canonicalPatterns && (
              <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-lg p-3 text-xs space-y-1">
                <div className="font-semibold text-indigo-300">Target AST Patterns</div>
                <div className="text-slate-300">
                  Optimal:{' '}
                  <span className="font-mono text-emerald-300">
                    {problem.canonicalPatterns.optimal}
                  </span>
                </div>
                <div className="text-slate-400">
                  Suboptimal:{' '}
                  <span className="font-mono text-amber-300">
                    {problem.canonicalPatterns.suboptimal}
                  </span>
                </div>
              </div>
            )}
          </>
        ) : problemSubs.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-500">
            No submissions yet for this problem. Write Java code and click Submit!
          </div>
        ) : (
          <div className="space-y-2.5">
            {problemSubs.map((sub) => (
              <div
                key={sub.submissionId}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-bold px-2 py-0.5 rounded ${
                        sub.verdict === 'AC'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {sub.verdict} ({sub.passedCount}/{sub.totalCount})
                    </span>
                    {sub.integrity?.strictMode && (
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[10px] ${
                          (sub.integrity.pasteAttempts || 0) === 0
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {(sub.integrity.pasteAttempts || 0) === 0
                          ? 'Verified (0 pastes)'
                          : `${sub.integrity.pasteAttempts} paste blocked`}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-500">
                    {new Date(sub.submittedAt).toLocaleTimeString()}
                  </span>
                </div>
                <div className="text-slate-300 font-mono">
                  {sub.detectedPattern} • {sub.estimatedComplexity}
                </div>
                <div className="text-slate-400">{sub.feedback}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
