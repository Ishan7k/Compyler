import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, LogIn, UserPlus, Sparkles, ShieldCheck, GitBranch, Code2 } from 'lucide-react';
import { loginUser, registerUser, demoLogin } from '../api/client';

export default function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAuthDone = async (user) => {
    await onAuthSuccess(user);
    navigate('/welcome');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await loginUser(email, password)
          : await registerUser(name, email, password);
      await handleAuthDone(user, mode === 'register');
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      const user = await demoLogin();
      await handleAuthDone(user, false);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Left Brand Showcase */}
        <div className="p-8 bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Compass className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Compyler</h1>
                <p className="text-xs text-slate-400">Compass Your Coding Journey</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed pt-2">
              An adaptive Java online judge that goes beyond Accepted/Wrong Answer by analyzing
              your code's algorithmic pattern and mapping your progress on a DSA Prerequisite DAG.
            </p>
          </div>

          <div className="space-y-3 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <Code2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Dual-Pipeline Sandbox + Tree-sitter Java AST Engine</span>
            </div>
            <div className="flex items-center gap-2.5">
              <GitBranch className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>12-Concept Interactive DSA Prerequisite DAG</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Calibrated Skill Quiz, Strict Guard & Detailed Reviews</span>
            </div>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="p-8 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">
              {mode === 'login' ? 'Sign in to Compyler' : 'Create Student Account'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Track your algorithmic mastery across sessions
            </p>
          </div>

          <button
            type="button"
            onClick={handleDemo}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-lg transition cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            Continue as Demo Student (student_01)
          </button>

          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <div className="flex-1 h-px bg-slate-800" />
            <span>OR</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                mode === 'login' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                mode === 'register' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="bg-rose-950/50 border border-rose-500/40 text-rose-200 rounded-lg px-3 py-2 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Harsh Kulkarni"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50"
            >
              {mode === 'login' ? (
                <>
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  Create Account & Take Skill Quiz
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
