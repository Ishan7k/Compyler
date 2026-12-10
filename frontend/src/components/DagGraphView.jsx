import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
} from '@xyflow/react';
import { CheckCircle2, AlertTriangle, Lock, Unlock, Sparkles, ArrowRight } from 'lucide-react';
import { formatPatternLabel } from '../utils/formatters';

const STATUS_CONFIG = {
  MASTERED: {
    border: 'border-emerald-500/70',
    bg: 'bg-emerald-950/45',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    label: 'Mastered',
    Icon: CheckCircle2,
    iconColor: 'text-emerald-400',
  },
  NEEDS_OPTIMIZATION: {
    border: 'border-amber-500/70',
    bg: 'bg-amber-950/40',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    label: 'Needs Optimization',
    Icon: AlertTriangle,
    iconColor: 'text-amber-400',
  },
  UNLOCKED: {
    border: 'border-cyan-500/60',
    bg: 'bg-[#10131c]',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    label: 'Unlocked',
    Icon: Unlock,
    iconColor: 'text-cyan-400',
  },
  LOCKED: {
    border: 'border-white/[0.1]',
    bg: 'bg-[#0b0d14]/90 opacity-85',
    badge: 'bg-white/[0.06] text-slate-400 border-white/[0.08]',
    label: 'Locked',
    Icon: Lock,
    iconColor: 'text-slate-500',
  },
};

function DagNodeCard({ data }) {
  const cfg = STATUS_CONFIG[data.status] || STATUS_CONFIG.UNLOCKED;
  const Icon = cfg.Icon;

  return (
    <div
      onClick={() => data.onSelectNode(data.id)}
      className={`w-56 rounded-2xl border-2 p-3.5 shadow-xl cursor-pointer transition hover:scale-[1.03] ${cfg.border} ${cfg.bg}`}
    >
      <Handle type="target" position={Position.Top} className="!bg-indigo-400 !w-2.5 !h-2.5" />

      <div className="flex items-center justify-between gap-2 mb-2">
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cfg.badge}`}>
          {cfg.label}
        </span>
        <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
      </div>

      <h4 className="text-sm font-bold text-white leading-snug">{data.name}</h4>

      {data.record?.bestPattern ? (
        <div className="mt-2 pt-2 border-t border-white/[0.08] text-[11px] text-emerald-300/90 truncate">
          Solved: {formatPatternLabel(data.record.bestPattern)}
        </div>
      ) : data.unmetPrerequisites?.length > 0 && data.status === 'LOCKED' ? (
        <div className="mt-2 pt-2 border-t border-white/[0.06] text-[10px] text-slate-400 truncate">
          Requires: {data.unmetPrerequisites.join(', ')}
        </div>
      ) : (
        <div className="mt-2 pt-2 border-t border-white/[0.06] text-[11px] text-slate-400">
          Ready to practice
        </div>
      )}

      <div className="mt-2 flex items-center justify-end text-[11px] font-medium text-indigo-300">
        <span>Practice in Lab</span>
        <ArrowRight className="w-3 h-3 ml-1" />
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-indigo-400 !w-2.5 !h-2.5" />
    </div>
  );
}

const NODE_TYPES = { dagNode: DagNodeCard };

/**
 * Wide landscape Top-Down layout proportioned for 16:9 screens so all 12 concepts
 * fill the page legibly with generous spacing and zero overlapping.
 */
const NODE_POSITIONS = {
  // Tier 1: Roots
  arrays_iteration: { x: 405, y: 10 },
  recursion_basics: { x: 1085, y: 10 },

  // Tier 2: Direct prerequisites from Roots
  prefix_sum: { x: 15, y: 195 },
  binary_search: { x: 265, y: 195 },
  hash_lookup: { x: 515, y: 195 },
  two_pointers: { x: 765, y: 195 },
  backtracking: { x: 1015, y: 195 },
  memoization_dp: { x: 1265, y: 195 },

  // Tier 3: Deeper & remaining Array/DP concepts
  stack_basics: { x: 140, y: 385 },
  greedy_sorting: { x: 390, y: 385 },
  sliding_window: { x: 765, y: 385 },
  tabulation_dp: { x: 1265, y: 385 },
};

export default function DagGraphView({ dagStatus, recommendation, onSelectNode }) {
  const nodes = useMemo(
    () =>
      dagStatus.map((item, idx) => ({
        id: item.id,
        type: 'dagNode',
        position: NODE_POSITIONS[item.id] || { x: 40 + idx * 250, y: 180 },
        data: {
          ...item,
          onSelectNode,
        },
      })),
    [dagStatus, onSelectNode]
  );

  const edges = useMemo(() => {
    const statusById = Object.fromEntries(dagStatus.map((n) => [n.id, n.status]));
    const list = [];
    for (const node of dagStatus) {
      for (const preId of node.prerequisites || []) {
        const preMastered = statusById[preId] === 'MASTERED';
        list.push({
          id: `${preId}->${node.id}`,
          source: preId,
          target: node.id,
          type: 'smoothstep',
          animated: preMastered,
          style: {
            stroke: preMastered ? '#34d399' : '#475569',
            strokeWidth: preMastered ? 2.5 : 1.5,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: preMastered ? '#34d399' : '#475569',
          },
        });
      }
    }
    return list;
  }, [dagStatus]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080a0f] overflow-hidden">
      {/* Recommendation & Legend Banner */}
      <div className="px-5 py-3 border-b border-white/[0.07] bg-[#10131c]/90 flex items-center justify-between gap-4 flex-wrap shrink-0">
        <div className="flex items-center gap-2.5 text-xs">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="text-slate-300">
            <strong className="text-white">Adaptive Tutor:</strong>{' '}
            {recommendation?.reason || 'Select any unlocked topic to begin.'}
          </span>
          {recommendation?.priorityTopic && (
            <button
              onClick={() => onSelectNode(recommendation.priorityTopic.id)}
              className="ml-2 px-3 py-1 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white font-semibold shadow-sm transition cursor-pointer flex items-center gap-1"
            >
              Go to {recommendation.priorityTopic.name}
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Mastered
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Needs Optimization
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Unlocked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" /> Locked
          </span>
        </div>
      </div>

      {/* React Flow Canvas */}
      <div className="flex-1 w-full h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          fitView
          fitViewOptions={{ padding: 0.08 }}
          minZoom={0.4}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="rgba(255,255,255,0.06)" gap={24} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}
