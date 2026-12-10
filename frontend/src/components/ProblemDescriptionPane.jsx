import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  History,
  CheckCircle2,
  AlertTriangle,
  Circle,
  Code2,
  Clock,
  Cpu,
  Copy,
  Check,
  Upload,
} from 'lucide-react';
import { formatPatternLabel } from '../utils/formatters';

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

export default function ProblemDescriptionPane({
  problem,
  dagStatus,
  submissions,
  onLoadSubmissionCode,
}) {
  const [subTab, setSubTab] = useState('description');
  const [expandedSubId, setExpandedSubId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const nodeStatus =
    dagStatus.find((n) => n.id === problem?.dagNodeId)?.status || 'UNLOCKED';
  const problemSubs = submissions.filter(
    (s) => s.problemId === problem?.problemId
  );

  const handleCopyCode = async (sub) => {
    try {
      await navigator.clipboard.writeText(sub.code || '');
      setCopiedId(sub.submissionId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <aside className="flex flex-col h-full bg-[#10131c] overflow-hidden">
      {/* Top Bar */}
      <div className="h-11 px-3 border-b border-white/[0.07] flex items-center justify-between gap-2 bg-[#0e1118] shrink-0">
        <Link
          to="/problems"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Problems
        </Link>

        <div className="flex items-center gap-1 bg-[#080a0f] p-0.5 rounded-lg border border-white/[0.07]">
          <button
            onClick={() => setSubTab('description')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
              subTab === 'description'
                ? 'bg-white/[0.1] text-white'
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
                ? 'bg-white/[0.1] text-white'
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
                <ul className="space-y-1 text-xs font-mono text-slate-300 bg-[#080a0f] p-3 rounded-lg border border-white/[0.06]">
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
                    className="bg-[#080a0f] border border-white/[0.06] rounded-lg p-2.5 font-mono text-xs space-y-1"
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
                  <span className="text-emerald-300">
                    {formatPatternLabel(problem.canonicalPatterns.optimal)}
                  </span>
                </div>
                <div className="text-slate-400">
                  Suboptimal:{' '}
                  <span className="text-amber-300">
                    {formatPatternLabel(problem.canonicalPatterns.suboptimal)}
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
          <div className="space-y-3">
            {problemSubs.map((sub, index) => {
              const isExpanded =
                expandedSubId === sub.submissionId ||
                (expandedSubId === null && index === 0);

              return (
                <div
                  key={sub.submissionId}
                  className="bg-[#0b0d14] border border-white/[0.08] rounded-xl p-3.5 text-xs space-y-2.5"
                >
                  {/* Top Summary Row */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`font-bold px-2 py-0.5 rounded-md ${
                          sub.verdict === 'AC'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {sub.verdict} ({sub.passedCount}/{sub.totalCount})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                          sub.masteryOutcome === 'OPTIMAL'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : sub.masteryOutcome === 'SUBOPTIMAL'
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                              : 'bg-white/[0.05] text-slate-300 border-white/[0.08]'
                        }`}
                      >
                        {sub.masteryOutcome}
                      </span>
                      {sub.integrity?.strictMode && (
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] ${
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
                    <span className="text-[11px] text-slate-500">
                      {new Date(sub.submittedAt).toLocaleString()}
                    </span>
                  </div>

                  {/* Metadata Badges: Pattern, Runtime, Sandbox */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-slate-200 font-medium">
                      {formatPatternLabel(sub.detectedPattern, sub.displayName)}{' '}
                      <span className="font-mono text-cyan-300">
                        ({sub.estimatedComplexity})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      {sub.timeSec != null && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {sub.timeSec}s
                        </span>
                      )}
                      {sub.runner && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] font-mono">
                          <Cpu className="w-3 h-3 text-cyan-400" /> {sub.runner}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-slate-400 leading-relaxed">{sub.feedback}</p>

                  {/* Code Toggle & Actions */}
                  {sub.code && (
                    <div className="pt-1 border-t border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSubId(isExpanded ? '__none__' : sub.submissionId)
                          }
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          {isExpanded ? 'Hide Submitted Code' : 'View Submitted Code'}
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyCode(sub)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[10px] text-slate-300 cursor-pointer"
                          >
                            {copiedId === sub.submissionId ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                          {onLoadSubmissionCode && (
                            <button
                              type="button"
                              onClick={() => onLoadSubmissionCode(sub.code)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/35 text-[10px] font-medium text-indigo-200 cursor-pointer"
                            >
                              <Upload className="w-3 h-3" /> Load in Editor
                            </button>
                          )}
                        </div>
                      </div>

                      {isExpanded && (
                        <pre className="bg-[#07090e] border border-white/[0.06] rounded-lg p-3 font-mono text-[11px] text-slate-200 overflow-x-auto max-h-64 leading-relaxed">
                          {sub.code}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
