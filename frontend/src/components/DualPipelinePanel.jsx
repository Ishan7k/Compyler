import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Cpu,
  Network,
  Sparkles,
  ArrowRight,
  Clock,
  Terminal,
  ChevronDown,
  ChevronUp,
  FileSearch,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

const VERDICT_BADGE = {
  AC: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  WA: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  CE: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  TLE: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  RE: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

const OUTCOME_BADGE = {
  OPTIMAL: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  SUBOPTIMAL: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  ACCEPTED_ALTERNATIVE: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  FAILED_FUNCTIONAL: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
};

export default function DualPipelinePanel({
  evalResult,
  errorMsg,
  isBusy,
  onNavigateToNode,
  onOpenDetailedReview,
}) {
  const [outputTab, setOutputTab] = useState('both'); // both | functional | structural
  const [showSignals, setShowSignals] = useState(false);

  if (isBusy) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-950 text-xs text-slate-400">
        <div className="flex items-center gap-2.5">
          <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Executing code in sandbox & running Java AST analysis...</span>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="h-full p-4 bg-slate-950 overflow-y-auto">
        <div className="bg-rose-950/40 border border-rose-500/40 text-rose-200 rounded-xl p-3.5 text-xs">
          <div className="font-semibold mb-1">Execution Error</div>
          <div className="font-mono whitespace-pre-wrap">{errorMsg}</div>
        </div>
      </div>
    );
  }

  if (!evalResult) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-slate-950 text-slate-500 p-6 text-center">
        <Terminal className="w-6 h-6 mb-2 text-slate-600" />
        <p className="text-xs font-medium text-slate-400">Console & AST Feedback</p>
        <p className="text-[11px] text-slate-500 mt-1 max-w-md">
          Run to test sample cases, or Submit to evaluate correctness, AST pattern complexity, and DAG mastery.
        </p>
      </div>
    );
  }

  const { functional, structural, mastery, detailedReview, integrity } = evalResult;
  const signalEntries = structural?.signals ? Object.entries(structural.signals) : [];

  const showFunctional = outputTab === 'both' || outputTab === 'functional' || !structural;
  const showStructural = Boolean(structural && mastery) && (outputTab === 'both' || outputTab === 'structural');

  return (
    <div className="h-full flex flex-col bg-slate-950 overflow-hidden">
      {/* Compact Header Tabs */}
      <div className="h-9 px-3 border-b border-slate-800/90 bg-slate-900/70 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1">
          {structural ? (
            <>
              <button
                onClick={() => setOutputTab('both')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                  outputTab === 'both' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setOutputTab('functional')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                  outputTab === 'functional' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Test Cases ({functional.passedCount}/{functional.totalCount})
              </button>
              <button
                onClick={() => setOutputTab('structural')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                  outputTab === 'structural' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                AST Analysis
              </button>
            </>
          ) : (
            <span className="text-[11px] font-medium text-slate-300">Run Result</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {detailedReview && (
            <button
              onClick={onOpenDetailedReview}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-[11px] font-semibold text-cyan-200 transition cursor-pointer"
            >
              <FileSearch className="w-3 h-3" />
              Detailed Review
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        <div
          className={`grid gap-3 ${
            showFunctional && showStructural ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {showFunctional && (
            <section className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-semibold text-slate-200">Functional Judge</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold border ${
                      VERDICT_BADGE[functional.verdict] || 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {functional.verdict}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800 text-slate-300 border border-slate-700">
                    {functional.passedCount}/{functional.totalCount} Passed
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-[11px] text-slate-400 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono">
                  Sandbox: {functional.runner}
                </span>
                {functional.timeSec != null && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {functional.timeSec}s
                  </span>
                )}
              </div>

              {functional.compileOutput && (
                <pre className="bg-amber-950/30 border border-amber-500/30 text-amber-200 p-2.5 rounded-lg text-[11px] font-mono whitespace-pre-wrap overflow-x-auto">
                  {functional.compileOutput}
                </pre>
              )}

              {functional.stderr && (
                <pre className="bg-rose-950/30 border border-rose-500/30 text-rose-200 p-2.5 rounded-lg text-[11px] font-mono whitespace-pre-wrap overflow-x-auto">
                  {functional.stderr}
                </pre>
              )}

              {functional.results?.length > 0 && (
                <div className="space-y-1.5">
                  {functional.results.map((tc) => (
                    <div
                      key={tc.caseIndex}
                      className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800/90 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {tc.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        )}
                        <span className="text-slate-400">Case {tc.caseIndex}</span>
                        <span className="text-slate-500 truncate">{JSON.stringify(tc.input)}</span>
                      </div>
                      <div className="shrink-0 text-[11px]">
                        <span className="text-slate-400">Out: </span>
                        <span className={tc.passed ? 'text-emerald-400' : 'text-rose-400'}>
                          {tc.actualOutput || '""'}
                        </span>
                        {!tc.passed && (
                          <span className="text-slate-400"> (Exp: {tc.expectedOutput})</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {showStructural && (
            <section className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Network className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-xs font-semibold text-slate-200">AST Pattern & Mastery</h3>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {integrity?.strictMode && (
                    <span
                      className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        integrity.pasteAttempts === 0 && integrity.tabSwitches === 0
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {integrity.pasteAttempts === 0 && integrity.tabSwitches === 0 ? (
                        <ShieldCheck className="w-3 h-3" />
                      ) : (
                        <ShieldAlert className="w-3 h-3" />
                      )}
                      Strict: {integrity.pasteAttempts} Paste{integrity.pasteAttempts === 1 ? '' : 's'} / {integrity.tabSwitches} Tab Switch{integrity.tabSwitches === 1 ? '' : 'es'}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      OUTCOME_BADGE[mastery.outcome] || 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {mastery.outcome}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
                  <div className="text-[10px] uppercase text-slate-500 font-semibold">
                    Detected Pattern
                  </div>
                  <div className="text-xs font-mono font-semibold text-indigo-300 mt-0.5 truncate">
                    {structural.patternId}
                  </div>
                  <div className="text-[11px] text-slate-400">{structural.displayName}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
                  <div className="text-[10px] uppercase text-slate-500 font-semibold">
                    Est. Complexity
                  </div>
                  <div className="text-sm font-mono font-bold text-cyan-300 mt-0.5">
                    {structural.estimatedComplexity}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Method: {structural.primaryMethod || 'N/A'}()
                  </div>
                </div>
              </div>

              {structural.evidence?.length > 0 && (
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase text-slate-500 font-semibold">
                      AST Evidence
                    </span>
                    {signalEntries.length > 0 && (
                      <button
                        onClick={() => setShowSignals((v) => !v)}
                        className="flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 cursor-pointer"
                      >
                        <span>{showSignals ? 'Hide' : 'Inspect'} Signals</span>
                        {showSignals ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {structural.evidence.map((ev, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-indigo-400 mt-0.5">•</span>
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>

                  {showSignals && (
                    <div className="pt-2 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px] font-mono">
                      {signalEntries.map(([key, val]) => (
                        <div
                          key={key}
                          className={`px-2 py-1 rounded border ${
                            val === true || (typeof val === 'number' && val > 0)
                              ? 'bg-indigo-950/50 border-indigo-500/40 text-indigo-200'
                              : 'bg-slate-900 border-slate-800 text-slate-500'
                          }`}
                        >
                          {key}: <span className="font-semibold">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-lg p-2.5 space-y-2">
                <div className="flex items-start gap-2 text-xs text-slate-200">
                  <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span>{mastery.feedback}</span>
                </div>
                {mastery.recommendation?.priorityTopic && (
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-indigo-500/20">
                    <span className="text-[11px] text-indigo-200">
                      Next: <strong>{mastery.recommendation.priorityTopic.name}</strong>
                    </span>
                    <button
                      onClick={() => onNavigateToNode(mastery.recommendation.priorityTopic.id)}
                      className="flex items-center gap-1 px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-medium transition cursor-pointer shrink-0"
                    >
                      Open Topic
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
