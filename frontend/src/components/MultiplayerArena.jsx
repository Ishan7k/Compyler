import { Users, Trophy, Plus, LogIn } from 'lucide-react';

/**
 * Phase 3 Component: Multiplayer Competitive Arena
 * Invite-code room lobby & AST-optimality leaderboard (wired to Socket.io in Phase 3).
 */
export default function MultiplayerArena() {
  return (
    <div className="flex-1 bg-slate-950 p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-6 h-6 text-indigo-400" />
            <div>
              <h1 className="text-lg font-bold text-white">Multiplayer Competitive Arena</h1>
              <p className="text-xs text-slate-400">
                Compete on DSA problems ranked by functional correctness + AST optimality
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-[11px] text-amber-300 font-medium">
            Phase 3 — Ready for Socket.io Wiring
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Plus className="w-4 h-4 text-emerald-400" /> Create Invite Room
            </div>
            <p className="text-xs text-slate-400">
              Generate a 6-character invite code and challenge classmates on a shared Java problem.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <LogIn className="w-4 h-4 text-cyan-400" /> Join via Room Code
            </div>
            <p className="text-xs text-slate-400">
              Enter an invite code to sync live coding status and AST optimality rankings.
            </p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-2 text-xs text-slate-400">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Leaderboard ranks Optimal (O(n) / O(log n)) solutions ahead of Brute Force (O(n^2)).</span>
        </div>
      </div>
    </div>
  );
}
