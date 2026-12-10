import { NavLink, Link } from 'react-router-dom';
import { Compass, ListChecks, GitBranch, User, LogIn } from 'lucide-react';

export default function Navbar({ currentUser }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
      isActive
        ? 'bg-white/[0.1] text-white shadow-xs border border-white/[0.08]'
        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
    }`;

  return (
    <header className="h-14 border-b border-white/[0.07] bg-[#0b0d14]/90 backdrop-blur-md px-5 flex items-center justify-between shrink-0 z-20">
      <div className="flex items-center gap-7">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-base tracking-tight text-white">Compyler</span>
        </Link>

        {currentUser ? (
          <nav className="flex items-center gap-1">
            <NavLink to="/problems" className={linkClass}>
              <ListChecks className="w-3.5 h-3.5 text-cyan-400" />
              Problems
            </NavLink>
            <NavLink to="/dag" className={linkClass}>
              <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
              Pathway Tree
            </NavLink>
            <NavLink to="/profile" className={linkClass}>
              <User className="w-3.5 h-3.5 text-indigo-400" />
              Profile
            </NavLink>
          </nav>
        ) : (
          <nav className="hidden sm:flex items-center gap-5 text-xs text-slate-400">
            <a href="/#how-it-works" className="hover:text-white transition">
              How It Works
            </a>
          </nav>
        )}
      </div>

      {currentUser ? (
        <Link
          to="/profile"
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs text-slate-200 transition"
        >
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500/40 to-cyan-500/40 border border-indigo-400/40 flex items-center justify-center text-[10px] font-bold text-white">
            {(currentUser?.name || currentUser?.userId || 'S').charAt(0).toUpperCase()}
          </div>
          <span className="max-w-32 truncate font-medium">
            {currentUser?.name || currentUser?.userId || 'Student'}
          </span>
        </Link>
      ) : (
        <Link
          to="/login"
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition"
        >
          <LogIn className="w-3.5 h-3.5" />
          Sign In
        </Link>
      )}
    </header>
  );
}
