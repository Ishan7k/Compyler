import { NavLink, Link } from 'react-router-dom';
import { Compass, ListChecks, GitBranch, User, LogIn } from 'lucide-react';

export default function Navbar({ currentUser }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
      isActive
        ? 'bg-indigo-600 text-white shadow'
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
    }`;

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-900/95 px-5 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-7">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-base tracking-tight text-white">Compyler</span>
        </Link>

        {currentUser ? (
          <nav className="flex items-center gap-1">
            <NavLink to="/problems" className={linkClass}>
              <ListChecks className="w-3.5 h-3.5" />
              Problems
            </NavLink>
            <NavLink to="/dag" className={linkClass}>
              <GitBranch className="w-3.5 h-3.5" />
              Mastery DAG
            </NavLink>
            <NavLink to="/profile" className={linkClass}>
              <User className="w-3.5 h-3.5" />
              Profile
            </NavLink>
          </nav>
        ) : (
          <nav className="hidden sm:flex items-center gap-4 text-xs text-slate-400">
            <a href="/#how-it-works" className="hover:text-white transition">
              How It Works
            </a>
          </nav>
        )}
      </div>

      {currentUser ? (
        <Link
          to="/profile"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 transition"
        >
          <div className="w-5 h-5 rounded-full bg-indigo-500/30 border border-indigo-400/50 flex items-center justify-center text-[10px] font-bold text-indigo-200">
            {(currentUser?.name || currentUser?.userId || 'S').charAt(0).toUpperCase()}
          </div>
          <span className="max-w-32 truncate font-medium">
            {currentUser?.name || currentUser?.userId || 'Student'}
          </span>
        </Link>
      ) : (
        <Link
          to="/login"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
        >
          <LogIn className="w-3.5 h-3.5" />
          Sign In
        </Link>
      )}
    </header>
  );
}
