import { X, Sparkles, CheckCircle2, Compass, Lightbulb } from 'lucide-react';

/**
 * Phase 2 Component: On-Demand Detailed Code Review Drawer
 * Renders "What You Did", "Where You Stand", and "What Could Be Better" on click.
 */
export default function DetailedReviewDrawer({ isOpen, onClose, review }) {
  if (!isOpen || !review) return null;

  const { whereYouStand = {} } = review;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-slate-900 border-l border-slate-700 h-full p-5 overflow-y-auto space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-base font-bold text-white">Detailed Code Review</h2>
              <p className="text-[11px] font-mono text-slate-400">{review.headline}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5 text-xs">
          {/* Section 1: What You Did */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="font-semibold text-cyan-300 flex items-center gap-1.5 text-sm">
              <CheckCircle2 className="w-4 h-4" /> What You Did
            </div>
            <ul className="space-y-1.5 text-slate-300 leading-relaxed">
              {(review.whatYouDid || []).map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Section 2: Where You Stand */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="font-semibold text-emerald-300 flex items-center gap-1.5 text-sm">
              <Compass className="w-4 h-4" /> Where You Stand
            </div>
            <p className="text-slate-300 leading-relaxed">
              {typeof whereYouStand === 'string' ? whereYouStand : whereYouStand.summary}
            </p>
            {typeof whereYouStand === 'object' && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
                  <div className="text-[10px] uppercase text-slate-500 font-semibold">
                    Your Complexity
                  </div>
                  <div className="font-mono font-bold text-cyan-300 mt-0.5">
                    {whereYouStand.yourComplexity || 'N/A'}
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
                  <div className="text-[10px] uppercase text-slate-500 font-semibold">
                    Target Optimal
                  </div>
                  <div className="font-mono text-[11px] text-emerald-300 mt-0.5 truncate" title={whereYouStand.targetPattern}>
                    {whereYouStand.targetPattern || 'N/A'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: What Could Be Better */}
          <div className="bg-indigo-950/35 border border-indigo-500/40 rounded-xl p-4 space-y-2">
            <div className="font-semibold text-indigo-300 flex items-center gap-1.5 text-sm">
              <Lightbulb className="w-4 h-4" /> What Could Be Better
            </div>
            <ul className="space-y-1.5 text-slate-200 leading-relaxed">
              {(review.whatCouldBeBetter || []).map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-0.5">→</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
