import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, PieChart } from 'lucide-react';
import { PROJECT_COLORS } from '../../utils/seedData';

const SEGMENTS = [
  { key: 'done', label: 'Done', color: '#10B981', barClass: 'bg-emerald-500' },
  { key: 'in_progress', label: 'In Progress', color: '#4F46E5', barClass: 'bg-indigo-600' },
  { key: 'todo', label: 'To Do', color: '#2563EB', barClass: 'bg-blue-600' },
  { key: 'backlog', label: 'Backlog', color: '#94A3B8', barClass: 'bg-slate-400' },
];

export function TaskProgressChart({ tasks, projects, getProjectStats }) {
  const [viewMode, setViewMode] = useState('stages'); // 'stages' | 'projects'
  const [hoveredStage, setHoveredStage] = useState(null);

  const stageCounts = useMemo(() => {
    const counts = { done: 0, in_progress: 0, todo: 0, backlog: 0 };
    tasks.forEach((t) => {
      if (counts[t.status] !== undefined) counts[t.status] += 1;
    });
    return counts;
  }, [tasks]);

  const total = tasks.length;
  const completionRate = total === 0 ? 0 : Math.round((stageCounts.done / total) * 100);

  // SVG Donut Calculations
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const donutArcs = useMemo(() => {
    if (total === 0) return [];
    let accumulated = 0;
    return SEGMENTS.map((seg) => {
      const count = stageCounts[seg.key];
      const fraction = count / total;
      const strokeLength = fraction * circumference;
      const dashOffset = -accumulated * circumference;
      accumulated += fraction;
      return {
        ...seg,
        count,
        percent: Math.round(fraction * 100),
        strokeLength,
        dashOffset,
      };
    }).filter((arc) => arc.count > 0);
  }, [stageCounts, total, circumference]);

  const activeStage = hoveredStage
    ? donutArcs.find((a) => a.key === hoveredStage) || null
    : null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Task Progress Overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {viewMode === 'stages'
              ? 'Distribution of tasks across Kanban stages'
              : 'Completion breakdown by project'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setViewMode('stages')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'stages'
                ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-300'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <PieChart className="h-3.5 w-3.5" />
            Stages
          </button>
          <button
            type="button"
            onClick={() => setViewMode('projects')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'projects'
                ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-800 dark:text-indigo-300'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Projects
          </button>
        </div>
      </div>

      {viewMode === 'stages' ? (
        <div className="mt-5 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
          {/* Interactive SVG Donut */}
          <div className="flex justify-center sm:col-span-5">
            <div className="relative flex h-44 w-44 items-center justify-center">
              <svg viewBox="0 0 144 144" className="h-full w-full -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="16"
                  className="text-slate-100 dark:text-slate-800"
                />
                {donutArcs.map((arc) => (
                  <circle
                    key={arc.key}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={hoveredStage === arc.key ? '19' : '16'}
                    strokeDasharray={`${arc.strokeLength} ${circumference}`}
                    strokeDashoffset={arc.dashOffset}
                    strokeLinecap="butt"
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredStage(arc.key)}
                    onMouseLeave={() => setHoveredStage(null)}
                  />
                ))}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {activeStage ? `${activeStage.percent}%` : `${completionRate}%`}
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {activeStage ? activeStage.label : 'Completed'}
                </span>
              </div>
            </div>
          </div>

          {/* Stage Breakdown Bars */}
          <div className="space-y-3.5 sm:col-span-7">
            {SEGMENTS.map((seg) => {
              const count = stageCounts[seg.key];
              const pct = total === 0 ? 0 : Math.round((count / total) * 100);
              return (
                <div
                  key={seg.key}
                  onMouseEnter={() => setHoveredStage(seg.key)}
                  onMouseLeave={() => setHoveredStage(null)}
                  className="rounded-xl p-2 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      {seg.label}
                    </div>
                    <span className="tabular-nums text-slate-500 dark:text-slate-400">
                      <strong className="font-semibold text-slate-900 dark:text-white">
                        {count}
                      </strong>{' '}
                      ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${seg.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-5 max-h-64 space-y-4 overflow-y-auto pr-1">
          {projects.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No projects available yet.
            </p>
          ) : (
            projects.map((project) => {
              const stats = getProjectStats(project.id);
              const colorObj =
                PROJECT_COLORS.find((c) => c.id === project.color) || PROJECT_COLORS[0];
              return (
                <div key={project.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <Link
                      to={`/board?project=${project.id}`}
                      className="flex min-w-0 items-center gap-2 font-medium text-slate-800 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400"
                    >
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${colorObj.bg}`} />
                      <span className="truncate">{project.name}</span>
                    </Link>
                    <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">
                      {stats.completed}/{stats.total} tasks ({stats.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${colorObj.bg}`}
                      style={{ width: `${stats.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
