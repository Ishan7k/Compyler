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

const DIFFICULTY_STYLES = {
  Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Hard: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
};

function StatusCell({ status }) {
  if (status === 'MASTERED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
        <CheckCircle2 className="w-4 h-4" /> Mastered
      </span>
    );
  }
  if (status === 'NEEDS_OPTIMIZATION') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-amber-400 font-medium">
        <AlertTriangle className="w-4 h-4" /> Suboptimal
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

export default function ProblemsPage({ problems, dagStatus, recommendation }) {
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const dagMap = useMemo(
    () => Object.fromEntries(dagStatus.map((n) => [n.id, n])),
    [dagStatus]
  );

  const masteredCount = dagStatus.filter((n) => n.status === 'MASTERED').length;
  const needsOptCount = dagStatus.filter((n) => n.status === 'NEEDS_OPTIMIZATION').length;
  const totalCount = problems.length || 12;

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      const nodeStatus = dagMap[p.dagNodeId]?.status || 'UNLOCKED';
      const matchesSearch =
        !search.trim() ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.topic.toLowerCase().includes(search.toLowerCase());
      const matchesDiff =
        difficultyFilter === 'All' || p.difficulty === difficultyFilter;
      const matchesStatus =
        statusFilter === 'All' || nodeStatus === statusFilter;
      return matchesSearch && matchesDiff && matchesStatus;
    });
  }, [problems, dagMap, search, difficultyFilter, statusFilter]);

  const recommendedProblem = recommendation?.priorityTopic
    ? problems.find((p) => p.dagNodeId === recommendation.priorityTopic.id)
    : null;

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Banner & Progress Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-white">DSA Problem Set</h1>
              <p className="text-xs text-slate-400 mt-1">
                Every problem evaluates both functional correctness and your algorithmic pattern via Java AST analysis.
              </p>
            </div>
            {recommendation?.priorityTopic && recommendedProblem && (
              <div className="bg-indigo-950/35 border border-indigo-500/40 rounded-lg px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>
                    <strong className="text-indigo-300">Recommended Next:</strong>{' '}
                    {recommendedProblem.title} ({recommendation.priorityTopic.name})
                  </span>
                </div>
                <Link
                  to={`/solve/${recommendedProblem.problemId}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
                >
                  Solve Now <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Curriculum Mastery
            </div>
            <div className="grid grid-cols-3 gap-2 my-3 text-center">
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
                <div className="text-lg font-bold text-emerald-400">{masteredCount}</div>
                <div className="text-[10px] text-slate-400">Mastered</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
                <div className="text-lg font-bold text-amber-400">{needsOptCount}</div>
                <div className="text-[10px] text-slate-400">Suboptimal</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5">
                <div className="text-lg font-bold text-slate-300">
                  {Math.max(0, totalCount - masteredCount)}
                </div>
                <div className="text-[10px] text-slate-400">Remaining</div>
              </div>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
                style={{ width: `${(masteredCount / totalCount) * 100}%` }}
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
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="MASTERED">Mastered</option>
              <option value="NEEDS_OPTIMIZATION">Needs Optimization</option>
              <option value="UNLOCKED">Unlocked</option>
              <option value="LOCKED">Locked</option>
            </select>
          </div>
        </div>

        {/* Problems Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase text-[11px]">
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Problem</th>
                <th className="py-3 px-4">Topic</th>
                <th className="py-3 px-4">Target Pattern</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((p) => {
                const nodeStatus = dagMap[p.dagNodeId]?.status || 'UNLOCKED';
                return (
                  <tr key={p.problemId} className="hover:bg-slate-800/35 transition">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusCell status={nodeStatus} />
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
                    <td className="py-3.5 px-4 font-mono text-[11px] text-cyan-300">
                      {p.canonicalPatterns?.optimal}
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
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white font-medium transition"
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
