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

const STATUS_CONFIG = {
  MASTERED: {
    border: 'border-emerald-500/70',
    bg: 'bg-emerald-950/50',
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
    bg: 'bg-slate-900',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    label: 'Unlocked',
    Icon: Unlock,
    iconColor: 'text-cyan-400',
  },
  LOCKED: {
    border: 'border-slate-700',
    bg: 'bg-slate-900/60 opacity-80',
    badge: 'bg-slate-800 text-slate-400 border-slate-700',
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
      className={`w-64 rounded-xl border-2 p-3.5 shadow-xl cursor-pointer transition hover:scale-[1.02] ${cfg.border} ${cfg.bg}`}
    >
      <Handle type="target" position={Position.Left} className="!bg-indigo-400 !w-2.5 !h-2.5" />

      <div className="flex items-center justify-between gap-2 mb-2">
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cfg.badge}`}>
          {cfg.label}
        </span>
        <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
      </div>

      <h4 className="text-sm font-bold text-white leading-snug">{data.name}</h4>
      <div className="text-[11px] font-mono text-slate-400 mt-0.5">{data.id}</div>

      {data.record?.bestPattern && (
        <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-300 font-mono truncate">
          Best: {data.record.bestPattern}
        </div>
      )}

      {data.unmetPrerequisites?.length > 0 && data.status === 'LOCKED' && (
        <div className="mt-2 text-[10px] text-slate-400">
          Requires: {data.unmetPrerequisites.join(', ')}
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-end text-[11px] font-medium text-indigo-300">
        <span>Practice in Lab</span>
        <ArrowRight className="w-3 h-3 ml-1" />
      </div>

      <Handle type="source" position={Position.Right} className="!bg-indigo-400 !w-2.5 !h-2.5" />
    </div>
  );
}

const NODE_TYPES = { dagNode: DagNodeCard };

// Clean non-overlapping positions for all 12 DSA concepts
const NODE_POSITIONS = {
  arrays_iteration: { x: 40, y: 290 },
  prefix_sum: { x: 380, y: 20 },
  two_pointers: { x: 380, y: 155 },
  sliding_window: { x: 720, y: 155 },
  binary_search: { x: 380, y: 290 },
  hash_lookup: { x: 380, y: 425 },
  stack_basics: { x: 380, y: 560 },
  greedy_sorting: { x: 380, y: 695 },
  recursion_basics: { x: 40, y: 860 },
  backtracking: { x: 380, y: 825 },
  memoization_dp: { x: 380, y: 960 },
  tabulation_dp: { x: 720, y: 960 },
};

export default function DagGraphView({ dagStatus, recommendation, onSelectNode }) {
  const nodes = useMemo(
    () =>
      dagStatus.map((item, idx) => ({
        id: item.id,
        type: 'dagNode',
        position: NODE_POSITIONS[item.id] || { x: 80 + idx * 320, y: 180 },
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
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
      {/* Recommendation & Legend Banner */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/70 flex items-center justify-between gap-4 flex-wrap shrink-0">
        <div className="flex items-center gap-2.5 text-xs">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="text-slate-300">
            <strong className="text-white">Adaptive Tutor:</strong>{' '}
            {recommendation?.reason || 'Select any unlocked topic to begin.'}
          </span>
          {recommendation?.priorityTopic && (
            <button
              onClick={() => onSelectNode(recommendation.priorityTopic.id)}
              className="ml-2 px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition cursor-pointer flex items-center gap-1"
            >
              Go to {recommendation.priorityTopic.name}
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Mastered
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Needs Optimization
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Unlocked
          </span>
          <span className="flex items-center gap-1">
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
          fitViewOptions={{ padding: 0.25 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#1e293b" gap={20} />
          <Controls className="!bg-slate-900 !border-slate-700 !fill-slate-300" />
        </ReactFlow>
      </div>
    </div>
  );
}
