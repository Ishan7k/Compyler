import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { Play, Send, RotateCcw, Shield, ShieldOff, AlertTriangle } from 'lucide-react';
import { runCode, submitCode, fetchSubmissions } from '../api/client';
import ProblemDescriptionPane from '../components/ProblemDescriptionPane';
import DualPipelinePanel from '../components/DualPipelinePanel';
import DetailedReviewDrawer from '../components/DetailedReviewDrawer';

export default function SolvePage({
  problems,
  currentUser,
  dagStatus,
  submissions,
  setSubmissions,
  setDagStatus,
  setRecommendation,
}) {
  const { problemId } = useParams();
  const navigate = useNavigate();

  const selectedProblem =
    problems.find((p) => p.problemId === problemId) || problems[0] || null;

  const [codeByProblem, setCodeByProblem] = useState({});
  const [evalResult, setEvalResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [reviewDrawerOpen, setReviewDrawerOpen] = useState(false);

  // Resizable split pane percentages
  const [leftPct, setLeftPct] = useState(37);
  const [outputPct, setOutputPct] = useState(40);
  const [draggingAxis, setDraggingAxis] = useState(null); // 'horizontal' | 'vertical' | null
  const containerRef = useRef(null);
  const rightPaneRef = useRef(null);

  // Strict Guard state
  const [strictMode, setStrictMode] = useState(false);
  const [pasteAttempts, setPasteAttempts] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [guardWarning, setGuardWarning] = useState(null);
  const strictModeRef = useRef(false);
  strictModeRef.current = strictMode;

  useEffect(() => {
    setEvalResult(null);
    setErrorMsg(null);
    setReviewDrawerOpen(false);
    setPasteAttempts(0);
    setTabSwitches(0);
  }, [problemId]);

  useEffect(() => {
    if (!guardWarning) return;
    const t = setTimeout(() => setGuardWarning(null), 2800);
    return () => clearTimeout(t);
  }, [guardWarning]);

  useEffect(() => {
    if (!strictMode) return;
    const onVisibilityChange = () => {
      if (document.hidden) setTabSwitches((c) => c + 1);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [strictMode]);

  // Smooth drag-to-resize listeners
  useEffect(() => {
    if (!draggingAxis) return;

    const handleMouseMove = (e) => {
      if (draggingAxis === 'horizontal' && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setLeftPct(Math.min(60, Math.max(22, pct)));
      } else if (draggingAxis === 'vertical' && rightPaneRef.current) {
        const rect = rightPaneRef.current.getBoundingClientRect();
        const pct = ((rect.bottom - e.clientY) / rect.height) * 100;
        setOutputPct(Math.min(72, Math.max(18, pct)));
      }
    };

    const handleMouseUp = () => setDraggingAxis(null);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingAxis]);

  const triggerPasteWarning = useCallback(() => {
    setPasteAttempts((c) => c + 1);
    setGuardWarning('Copy-paste blocked in Strict Assessment Mode.');
  }, []);

  const handleEditorMount = (editor, monaco) => {
    const domNode = editor.getDomNode();
    if (domNode) {
      domNode.addEventListener(
        'paste',
        (e) => {
          if (strictModeRef.current) {
            e.preventDefault();
            e.stopPropagation();
            triggerPasteWarning();
          }
        },
        true
      );
      domNode.addEventListener('contextmenu', (e) => {
        if (strictModeRef.current) e.preventDefault();
      });
    }

    editor.onKeyDown((e) => {
      if (!strictModeRef.current) return;
      if ((e.ctrlKey || e.metaKey) && e.keyCode === monaco.KeyCode.KeyV) {
        e.preventDefault();
        e.stopPropagation();
        triggerPasteWarning();
      }
    });
  };

  const currentCode = selectedProblem
    ? codeByProblem[selectedProblem.problemId] ?? selectedProblem.starterCode
    : '';

  const handleResetCode = () => {
    if (!selectedProblem) return;
    setCodeByProblem((prev) => ({
      ...prev,
      [selectedProblem.problemId]: selectedProblem.starterCode,
    }));
  };

  const handleRun = async () => {
    if (!selectedProblem || isBusy) return;
    setIsBusy(true);
    setErrorMsg(null);
    try {
      const res = await runCode(selectedProblem.problemId, currentCode);
      setEvalResult({
        functional: res.functional,
        structural: null,
        mastery: null,
      });
    } catch (err) {
      setErrorMsg(err.response?.data?.details || err.response?.data?.error || err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedProblem || isBusy) return;
    setIsBusy(true);
    setErrorMsg(null);
    try {
      const uid = currentUser?.userId || 'student_01';
      const integrity = { strictMode, pasteAttempts, tabSwitches };
      const res = await submitCode(selectedProblem.problemId, currentCode, uid, integrity);
      setEvalResult(res);
      if (res.mastery?.dagStatus) setDagStatus(res.mastery.dagStatus);
      if (res.mastery?.recommendation) setRecommendation(res.mastery.recommendation);
      const updatedSubs = await fetchSubmissions(uid);
      setSubmissions(updatedSubs);
    } catch (err) {
      setErrorMsg(err.response?.data?.details || err.response?.data?.error || err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleNavigateToNode = (dagNodeId) => {
    const match = problems.find((p) => p.dagNodeId === dagNodeId);
    if (match) {
      navigate(`/solve/${match.problemId}`);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex-1 flex flex-col md:flex-row overflow-hidden ${
        draggingAxis ? 'select-none' : ''
      }`}
    >
      {/* Left Resizable Pane: Problem Description */}
      <div
        style={{ width: `${leftPct}%` }}
        className="hidden md:block h-full shrink-0 overflow-hidden"
      >
        <ProblemDescriptionPane
          problem={selectedProblem}
          dagStatus={dagStatus}
          submissions={submissions}
          onLoadSubmissionCode={(code) => {
            if (!selectedProblem) return;
            setCodeByProblem((prev) => ({
              ...prev,
              [selectedProblem.problemId]: code,
            }));
          }}
        />
      </div>

      {/* Mobile fallback header */}
      <div className="md:hidden h-64 border-b border-slate-800 overflow-hidden shrink-0">
        <ProblemDescriptionPane
          problem={selectedProblem}
          dagStatus={dagStatus}
          submissions={submissions}
          onLoadSubmissionCode={(code) => {
            if (!selectedProblem) return;
            setCodeByProblem((prev) => ({
              ...prev,
              [selectedProblem.problemId]: code,
            }));
          }}
        />
      </div>

      {/* Horizontal Drag Handle */}
      <div
        onMouseDown={() => setDraggingAxis('horizontal')}
        title="Drag to resize problem & editor panes"
        className="hidden md:flex w-1.5 bg-slate-800/80 hover:bg-indigo-500/80 cursor-col-resize items-center justify-center transition-colors shrink-0"
      >
        <div className="w-0.5 h-8 rounded-full bg-slate-600" />
      </div>

      {/* Right Pane: Monaco Editor + Vertical Splitter + Output Panel */}
      <div
        ref={rightPaneRef}
        className="flex-1 flex flex-col h-full min-w-0 overflow-hidden"
      >
        {/* Clean Editor Toolbar */}
        <div className="h-11 px-3.5 bg-[#0e1118] border-b border-white/[0.07] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] font-mono text-amber-300">
              Java
            </span>
            <button
              onClick={() => {
                setStrictMode((p) => !p);
                setPasteAttempts(0);
                setTabSwitches(0);
                setGuardWarning(null);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition cursor-pointer ${
                strictMode
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-white/[0.04] border-white/[0.08] text-slate-400 hover:text-slate-200 hover:bg-white/[0.07]'
              }`}
            >
              {strictMode ? (
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <ShieldOff className="w-3.5 h-3.5" />
              )}
              <span>{strictMode ? 'Strict Guard ON' : 'Strict Guard'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetCode}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/[0.09] bg-white/[0.04] hover:bg-white/[0.08] text-xs text-slate-300 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
            <button
              onClick={handleRun}
              disabled={isBusy || !selectedProblem}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-medium text-emerald-200 transition cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              Run
            </button>
            <button
              onClick={handleSubmit}
              disabled={isBusy || !selectedProblem}
              className="flex items-center gap-1.5 px-3.5 py-1 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              Submit
            </button>
          </div>
        </div>

        {guardWarning && (
          <div className="px-3 py-1.5 bg-amber-950/70 border-b border-amber-500/40 text-amber-200 text-xs flex items-center gap-2 shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{guardWarning}</span>
          </div>
        )}

        {/* Monaco Code Editor */}
        <div
          className={`flex-1 min-h-[140px] ${
            draggingAxis ? 'pointer-events-none' : ''
          }`}
        >
          <Editor
            height="100%"
            language="java"
            theme="vs-dark"
            value={currentCode}
            onMount={handleEditorMount}
            onChange={(val) => {
              if (!selectedProblem) return;
              setCodeByProblem((prev) => ({
                ...prev,
                [selectedProblem.problemId]: val ?? '',
              }));
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 13.5,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              padding: { top: 12 },
            }}
          />
        </div>

        {/* Vertical Drag Handle */}
        <div
          onMouseDown={() => setDraggingAxis('vertical')}
          title="Drag to resize editor & output panel"
          className="h-1.5 bg-slate-800/80 hover:bg-indigo-500/80 cursor-row-resize flex items-center justify-center transition-colors shrink-0"
        >
          <div className="h-0.5 w-10 rounded-full bg-slate-600" />
        </div>

        {/* Bottom Resizable Pane: Dual-Pipeline Results */}
        <div
          style={{ height: `${outputPct}%` }}
          className="shrink-0 overflow-hidden"
        >
          <DualPipelinePanel
            evalResult={evalResult}
            errorMsg={errorMsg}
            isBusy={isBusy}
            onNavigateToNode={handleNavigateToNode}
            onOpenDetailedReview={() => setReviewDrawerOpen(true)}
          />
        </div>
      </div>

      <DetailedReviewDrawer
        isOpen={reviewDrawerOpen}
        onClose={() => setReviewDrawerOpen(false)}
        review={evalResult?.detailedReview}
      />
    </div>
  );
}
