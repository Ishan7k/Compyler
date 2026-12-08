import { useState } from 'react';
import { BookOpen, History, CheckCircle2, AlertTriangle, Lock, Circle } from 'lucide-react';

const DIFFICULTY_STYLES = {
  Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Hard: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
};

function StatusDot({ status }) {
  if (status === 'MASTERED') {
    return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" title="Mastered Optimally" />;
  }
  if (status === 'NEEDS_OPTIMIZATION') {
    return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" title="Solved Suboptimally" />;
  }
  if (status === 'LOCKED') {
    return <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" title="Prerequisites Locked" />;
  }
  return <Circle className="w-3.5 h-3.5 text-cyan-400 shrink-0" title="Unlocked" />;
}

export default function ProblemPanel({
  problems,
  selectedProblem,
  onSelectProblem,
  dagStatus,
  submissions,
}) {
  const [subTab, setSubTab] = useState('description');

  const dagMap = Object.fromEntries(dagStatus.map((n) => [n.id, n]));
  const problemSubs = submissions.filter(
    (s) => s.problemId === selectedProblem?.problemId
  );

  return (
    <aside className="flex flex-col h-full bg-slate-900 border-r border-slate-800 overflow-hidden">
      {/* Problem Selector */}
      <div className="p-3 border-b border-slate-800 bg-slate-900/80">
        <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
          Select Problem
        </label>
        <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
          {problems.map((p) => {
            const nodeStatus = dagMap[p.dagNodeId]?.status || 'UNLOCKED';
            const isSelected = p.problemId === selectedProblem?.problemId;
            return (
              <button
                key={p.problemId}
                onClick={() => onSelectProblem(p.problemId)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition cursor-pointer border ${
                  isSelected
                    ? 'bg-indigo-600/20 border-indigo-500/60 text-white'
                    : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <StatusDot status={nodeStatus} />
                  <span className="truncate font-medium">{p.title}</span>
                </div>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] border shrink-0 ${
                    DIFFICULTY_STYLES[p.difficulty] || 'text-slate-400 border-slate-700'
                  }`}
                >
                  {p.difficulty}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex border-b border-slate-800 px-3 pt-2 gap-4 bg-slate-900/60 shrink-0">
        <button
          onClick={() => setSubTab('description')}
          className={`flex items-center gap-1.5 pb-2 text-xs font-medium border-b-2 transition cursor-pointer ${
            subTab === 'description'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Description
        </button>
        <button
          onClick={() => setSubTab('submissions')}
          className={`flex items-center gap-1.5 pb-2 text-xs font-medium border-b-2 transition cursor-pointer ${
            subTab === 'submissions'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Submissions ({problemSubs.length})
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
        {!selectedProblem ? (
          <p className="text-slate-400 text-xs">Loading problem...</p>
        ) : subTab === 'description' ? (
          <>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <h1 className="text-lg font-bold text-white">{selectedProblem.title}</h1>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs border ${
                    DIFFICULTY_STYLES[selectedProblem.difficulty]
                  }`}
                >
                  {selectedProblem.difficulty}
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs bg-slate-800 text-slate-300 border border-slate-700">
                  {selectedProblem.topic}
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  DAG: {selectedProblem.dagNodeId}
                </span>
              </div>
            </div>

            <p className="text-slate-300 leading-relaxed text-[13px]">
              {selectedProblem.description}
            </p>

            {selectedProblem.constraints?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Constraints
                </h3>
                <ul className="space-y-1 text-xs font-mono text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800">
                  {selectedProblem.constraints.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Test Cases
              </h3>
              <div className="space-y-2">
                {selectedProblem.testCases.map((tc, idx) => (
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

            {selectedProblem.canonicalPatterns && (
              <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-lg p-3 text-xs space-y-1">
                <div className="font-semibold text-indigo-300">AST Target Patterns</div>
                <div className="text-slate-300">
                  Optimal:{' '}
                  <span className="font-mono text-emerald-300">
                    {selectedProblem.canonicalPatterns.optimal}
                  </span>
                </div>
                <div className="text-slate-400">
                  Suboptimal:{' '}
                  <span className="font-mono text-amber-300">
                    {selectedProblem.canonicalPatterns.suboptimal}
                  </span>
                </div>
              </div>
            )}
          </>
        ) : problemSubs.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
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
                      <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[10px]">
                        Strict ({sub.integrity.pasteAttempts || 0}p)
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
