import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { fetchDiagnosticQuiz, submitDiagnosticQuiz } from '../api/client';

const LEVEL_BADGE = {
  Beginner: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  Intermediate: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Advanced: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
};

export default function QuizPage({ currentUser, problems, onQuizCompleted }) {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('disclaimer');
  const [disclaimer, setDisclaimer] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [acknowledged, setAcknowledged] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDiagnosticQuiz()
      .then((data) => {
        setDisclaimer(data.disclaimer);
        setQuestions(data.questions || []);
      })
      .catch((err) => setError(err.message));
  }, []);

  const activeQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  const handleSubmitQuiz = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await submitDiagnosticQuiz({
        answers,
        acknowledgedHonesty: acknowledged,
        userId: currentUser?.userId || 'student_01',
      });
      setResult(data);
      setPhase('result');
      onQuizCompleted?.(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoRecommended = () => {
    const match = problems.find((p) => p.dagNodeId === result?.recommendedStartTopic);
    if (match) {
      navigate(`/solve/${match.problemId}`);
    } else {
      navigate('/problems');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-6 flex items-start justify-center">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-4">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-800">
          <ShieldCheck className="w-5 h-5 text-indigo-400" />
          <div>
            <h1 className="text-base font-bold text-white">Diagnostic Skill Assessment</h1>
            <p className="text-xs text-slate-400">
              Calibrating personalized DSA roadmap for{' '}
              <span className="text-cyan-400 font-mono">
                {currentUser?.name || currentUser?.userId}
              </span>
            </p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-950/50 border border-rose-500/40 text-rose-200 rounded-lg px-3 py-2 text-xs">
              {error}
            </div>
          )}

          {phase === 'disclaimer' && (
            <div className="space-y-4">
              <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-4 space-y-2">
                <h2 className="text-sm font-bold text-amber-300">
                  {disclaimer?.title || 'Honesty & Skill Assessment Disclaimer'}
                </h2>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {disclaimer?.message ||
                    'Your responses must be 100% genuine and completed without external help so Compyler can personalize your learning path accurately.'}
                </p>
              </div>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition">
                <input
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  className="mt-0.5 accent-indigo-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-xs text-slate-300 leading-relaxed">
                  {disclaimer?.acknowledgmentLabel ||
                    'I confirm my answers will be 100% honest so Compyler can personalize my learning path.'}
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => navigate('/problems')}
                  className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
                >
                  Skip to Problems
                </button>
                <button
                  disabled={!acknowledged || questions.length === 0}
                  onClick={() => setPhase('questions')}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-40"
                >
                  I Agree & Start Quiz ({questions.length} Questions)
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {phase === 'questions' && activeQuestion && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Question <strong className="text-white">{currentIdx + 1}</strong> of{' '}
                  {questions.length}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                    {activeQuestion.topic}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
                    {activeQuestion.difficulty}
                  </span>
                </div>
              </div>

              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all"
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                />
              </div>

              <p className="text-sm font-medium text-white leading-relaxed">
                {activeQuestion.prompt}
              </p>

              <div className="space-y-2">
                {activeQuestion.options.map((opt, idx) => {
                  const selected = answers[activeQuestion.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [activeQuestion.id]: idx }))
                      }
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition cursor-pointer flex items-center gap-3 ${
                        selected
                          ? 'bg-indigo-600/20 border-indigo-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold border shrink-0 ${
                          selected
                            ? 'bg-indigo-600 border-indigo-400 text-white'
                            : 'bg-slate-900 border-slate-700 text-slate-400'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="font-mono text-[12px]">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs text-slate-300 cursor-pointer disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Previous
                </button>

                <span className="text-[11px] text-slate-500">
                  {answeredCount}/{questions.length} answered
                </span>

                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-medium text-white cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!allAnswered || loading}
                    onClick={handleSubmitQuiz}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-40"
                  >
                    {loading ? 'Grading...' : 'Submit Diagnostic'}
                  </button>
                )}
              </div>
            </div>
          )}

          {phase === 'result' && result && (
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="text-xs text-slate-400">Your Calibrated Score</div>
                  <div className="text-2xl font-bold text-white mt-0.5">
                    {result.score} / {result.total}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    LEVEL_BADGE[result.skillLevel] || 'bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  Level: {result.skillLevel}
                </span>
              </div>

              <div className="bg-indigo-950/35 border border-indigo-500/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-slate-200">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-indigo-300 mb-0.5">
                    Personalized Starting Path: {result.recommendedStartTopic}
                  </div>
                  <p>{result.summaryMessage}</p>
                </div>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {result.breakdown.map((item, i) => (
                  <div
                    key={item.id}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-2 font-medium">
                      {item.isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      )}
                      <span className="text-white">
                        Q{i + 1}: {item.topic}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 pl-5">{item.explanation}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => navigate('/problems')}
                  className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
                >
                  Browse All Problems
                </button>
                <button
                  onClick={handleGoRecommended}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer"
                >
                  Start Recommended Topic
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
