import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Circle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { formatPatternLabel } from '../utils/formatters';

const DIFFICULTY_STYLES = {
  Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Hard: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
};

function StatusCell({ status }) {
  if (status === 'SOLVED_OPTIMAL') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
        <CheckCircle2 className="w-4 h-4" /> Solved
      </span>
    );
  }
  if (status === 'SOLVED_SUBOPTIMAL') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-amber-400 font-medium">
        <AlertTriangle className="w-4 h-4" /> Solved (Suboptimal)
      </span>
    );
  }
  if (status === 'LOCKED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
        <Lock className="w-3.5 h-3.5" /> Locked
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-cyan-400">
      <Circle className="w-3.5 h-3.5" /> Unlocked
    </span>
  );
}

export default function ProblemsPage({ problems, dagStatus, submissions = [], recommendation }) {
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const dagMap = useMemo(
    () => Object.fromEntries(dagStatus.map((n) => [n.id, n])),
    [dagStatus]
  );

  // Compute actual per-problem solved state from user's submissions
  const problemSolvedMap = useMemo(() => {
    const map = {};
    for (const sub of submissions) {
      if (sub.verdict !== 'AC') continue;
      const prev = map[sub.problemId];
      if (sub.masteryOutcome === 'OPTIMAL') {
        map[sub.problemId] = 'SOLVED_OPTIMAL';
      } else if (!prev) {
        map[sub.problemId] = 'SOLVED_SUBOPTIMAL';
      }
    }
    return map;
  }, [submissions]);

  const getProblemStatus = (p) => {
    if (problemSolvedMap[p.problemId]) return problemSolvedMap[p.problemId];
    return dagMap[p.dagNodeId]?.status === 'LOCKED' ? 'LOCKED' : 'UNLOCKED';
  };

  const topics = useMemo(
    () => ['All', ...Array.from(new Set(problems.map((p) => p.topic)))],
    [problems]
  );

  const solvedCount = Object.keys(problemSolvedMap).length;
  const masteredCount = dagStatus.filter((n) => n.status === 'MASTERED').length;
  const needsOptCount = dagStatus.filter((n) => n.status === 'NEEDS_OPTIMIZATION').length;
  const totalConcepts = dagStatus.length || 12;

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      const pStatus = getProblemStatus(p);
      const matchesSearch =
        !search.trim() ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.topic.toLowerCase().includes(search.toLowerCase());
      const matchesTopic = topicFilter === 'All' || p.topic === topicFilter;
      const matchesDiff =
        difficultyFilter === 'All' || p.difficulty === difficultyFilter;
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'SOLVED'
          ? pStatus === 'SOLVED_OPTIMAL' || pStatus === 'SOLVED_SUBOPTIMAL'
          : pStatus === statusFilter);
      return matchesSearch && matchesTopic && matchesDiff && matchesStatus;
    });
  }, [problems, dagMap, problemSolvedMap, search, topicFilter, difficultyFilter, statusFilter]);

  const recommendedProblem = recommendation?.priorityTopic
    ? problems.find((p) => p.dagNodeId === recommendation.priorityTopic.id)
    : null;

  return (
    <div className="flex-1 overflow-y-auto bg-[#080a0f] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Banner & Progress Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-[#10131c] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-white">
                DSA Problem Set ({problems.length})
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Every problem evaluates both functional correctness and your algorithmic pattern via Java AST analysis.
              </p>
            </div>
            {recommendation?.priorityTopic && recommendedProblem && (
              <div className="bg-indigo-950/30 border border-indigo-500/35 rounded-xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>
                    <strong className="text-indigo-300">Recommended Next:</strong>{' '}
                    {recommendedProblem.title} ({recommendation.priorityTopic.name})
                  </span>
                </div>
                <Link
                  to={`/solve/${recommendedProblem.problemId}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition"
                >
                  Solve Now <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Curriculum Mastery
            </div>
            <div className="grid grid-cols-3 gap-2 my-3 text-center">
              <div className="bg-[#0b0d14] border border-white/[0.06] rounded-xl p-2.5">
                <div className="text-lg font-bold text-emerald-400">{masteredCount}</div>
                <div className="text-[10px] text-slate-400">Mastered</div>
              </div>
              <div className="bg-[#0b0d14] border border-white/[0.06] rounded-xl p-2.5">
                <div className="text-lg font-bold text-amber-400">{needsOptCount}</div>
                <div className="text-[10px] text-slate-400">Suboptimal</div>
              </div>
              <div className="bg-[#0b0d14] border border-white/[0.06] rounded-xl p-2.5">
                <div className="text-lg font-bold text-slate-300">
                  {Math.max(0, totalConcepts - masteredCount)}
                </div>
                <div className="text-[10px] text-slate-400">Remaining</div>
              </div>
            </div>
            <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                style={{ width: `${(masteredCount / totalConcepts) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="relative flex-1 min-w-60 max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems or topics..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#10131c] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#10131c] border border-white/[0.08] text-slate-200 focus:outline-none"
            >
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Topics' : t}
                </option>
              ))}
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#10131c] border border-white/[0.08] text-slate-200 focus:outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#10131c] border border-white/[0.08] text-slate-200 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="SOLVED">Solved ({solvedCount})</option>
              <option value="SOLVED_SUBOPTIMAL">Solved (Suboptimal)</option>
              <option value="UNLOCKED">Unlocked</option>
              <option value="LOCKED">Locked</option>
            </select>
          </div>
        </div>

        {/* Problems Table */}
        <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] bg-[#0b0d14] text-slate-400 uppercase text-[11px]">
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Problem</th>
                <th className="py-3 px-4">Topic</th>
                <th className="py-3 px-4">Target Pattern</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filtered.map((p) => {
                const pStatus = getProblemStatus(p);
                return (
                  <tr key={p.problemId} className="hover:bg-white/[0.025] transition">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusCell status={pStatus} />
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <Link
                        to={`/solve/${p.problemId}`}
                        className="hover:text-indigo-400 transition"
                      >
                        {p.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">{p.topic}</td>
                    <td className="py-3.5 px-4 text-xs text-cyan-300">
                      {formatPatternLabel(p.canonicalPatterns?.optimal)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] border ${
                          DIFFICULTY_STYLES[p.difficulty]
                        }`}
                      >
                        {p.difficulty}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/solve/${p.problemId}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-indigo-500 text-slate-200 hover:text-white border border-white/[0.08] font-medium transition"
                      >
                        Solve <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No matching problems found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
