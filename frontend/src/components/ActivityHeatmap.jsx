import { useMemo, useState } from 'react';
import { Flame, CalendarDays, Zap } from 'lucide-react';

function toLocalDateKey(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDotStyle(count) {
  if (count === 0) return 'bg-white/[0.05] border-white/[0.05]';
  if (count === 1) return 'bg-emerald-950 border-emerald-700/50';
  if (count === 2) return 'bg-emerald-700/80 border-emerald-500/50';
  if (count <= 4) return 'bg-emerald-500/90 border-emerald-400/60';
  return 'bg-emerald-400 border-emerald-300/80 shadow-[0_0_8px_rgba(52,211,153,0.45)]';
}

export default function ActivityHeatmap({ submissions = [] }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const { weeks, monthLabels, totalActiveDays, currentStreak, maxStreak, totalCount } =
    useMemo(() => {
      const counts = new Map();
      for (const s of submissions) {
        const key = toLocalDateKey(s.submittedAt);
        if (!key) continue;
        counts.set(key, (counts.get(key) || 0) + 1);
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Build 24 full weeks (168 days) ending on Saturday of current week
      const endOfWeek = new Date(today);
      endOfWeek.setDate(today.getDate() + (6 - today.getDay()));

      const totalDays = 24 * 7;
      const startDate = new Date(endOfWeek);
      startDate.setDate(endOfWeek.getDate() - totalDays + 1);

      const gridWeeks = [];
      const labels = [];
      let lastMonth = -1;

      for (let w = 0; w < 24; w++) {
        const col = [];
        for (let d = 0; d < 7; d++) {
          const cellDate = new Date(startDate);
          cellDate.setDate(startDate.getDate() + w * 7 + d);
          const isFuture = cellDate > today;
          const key = toLocalDateKey(cellDate);
          const count = isFuture ? 0 : counts.get(key) || 0;

          if (d === 0 && cellDate.getMonth() !== lastMonth && !isFuture) {
            lastMonth = cellDate.getMonth();
            labels.push({
              weekIndex: w,
              label: cellDate.toLocaleDateString('en-US', { month: 'short' }),
            });
          }

          col.push({
            key,
            date: cellDate,
            count,
            isFuture,
            formatted: cellDate.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }),
          });
        }
        gridWeeks.push(col);
      }

      // Compute active days & streaks up to today
      let activeDays = 0;
      let longest = 0;
      let running = 0;

      const sortedKeys = Array.from(counts.keys()).sort();
      activeDays = sortedKeys.length;

      // Scan chronologically across last 365 days for clean streak calculation
      const scanStart = new Date(today);
      scanStart.setDate(today.getDate() - 364);
      for (let i = 0; i < 365; i++) {
        const d = new Date(scanStart);
        d.setDate(scanStart.getDate() + i);
        const k = toLocalDateKey(d);
        if ((counts.get(k) || 0) > 0) {
          running += 1;
          if (running > longest) longest = running;
        } else {
          running = 0;
        }
      }

      // Current streak counts backwards from today (or yesterday if not submitted yet today)
      let current = 0;
      const todayKey = toLocalDateKey(today);
      const startOffset = (counts.get(todayKey) || 0) > 0 ? 0 : 1;
      for (let offset = startOffset; offset < 365; offset++) {
        const d = new Date(today);
        d.setDate(today.getDate() - offset);
        const k = toLocalDateKey(d);
        if ((counts.get(k) || 0) > 0) {
          current += 1;
        } else {
          break;
        }
      }

      return {
        weeks: gridWeeks,
        monthLabels: labels,
        totalActiveDays: activeDays,
        currentStreak: current,
        maxStreak: longest,
        totalCount: submissions.length,
      };
    }, [submissions]);

  return (
    <div className="bg-[#10131c] border border-white/[0.08] rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-emerald-400" />
            Daily Coding Activity
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {hoveredDay
              ? `${hoveredDay.count} submission${hoveredDay.count === 1 ? '' : 's'} on ${hoveredDay.formatted}`
              : `${totalCount} total submission${totalCount === 1 ? '' : 's'} recorded across ${totalActiveDays} active day${totalActiveDays === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06]">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Streak:</span>
            <span className="font-semibold text-white">{currentStreak}d</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06]">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Max:</span>
            <span className="font-semibold text-white">{maxStreak}d</span>
          </div>
        </div>
      </div>

      {/* Heatmap Matrix */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-block min-w-full">
          {/* Month Header */}
          <div className="flex gap-1.5 pl-7 mb-1.5 text-[10px] text-slate-500 h-4 relative">
            {weeks.map((_, wIdx) => {
              const found = monthLabels.find((m) => m.weekIndex === wIdx);
              return (
                <div key={wIdx} className="w-3.5 shrink-0 text-left">
                  {found ? found.label : ''}
                </div>
              );
            })}
          </div>

          <div className="flex gap-1.5">
            {/* Weekday Labels */}
            <div className="flex flex-col justify-between py-0.5 pr-1 text-[10px] text-slate-500 w-6 shrink-0">
              <span></span>
              <span>Mon</span>
              <span></span>
              <span>Wed</span>
              <span></span>
              <span>Fri</span>
              <span></span>
            </div>

            {/* 24 Week Columns */}
            <div className="flex gap-1.5">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1.5">
                  {week.map((day) =>
                    day.isFuture ? (
                      <div key={day.key} className="w-3.5 h-3.5 opacity-0" />
                    ) : (
                      <button
                        key={day.key}
                        type="button"
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        title={`${day.count} submission${day.count === 1 ? '' : 's'} on ${day.formatted}`}
                        className={`w-3.5 h-3.5 rounded-[4px] border transition-transform hover:scale-125 hover:ring-1 hover:ring-white/40 cursor-default ${getDotStyle(
                          day.count
                        )}`}
                      />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-white/[0.06]">
        <span>Last 24 weeks</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[3px] bg-white/[0.05] border border-white/[0.05]" />
          <span className="w-3 h-3 rounded-[3px] bg-emerald-950 border border-emerald-700/50" />
          <span className="w-3 h-3 rounded-[3px] bg-emerald-700/80 border border-emerald-500/50" />
          <span className="w-3 h-3 rounded-[3px] bg-emerald-500/90 border border-emerald-400/60" />
          <span className="w-3 h-3 rounded-[3px] bg-emerald-400 border border-emerald-300/80" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
