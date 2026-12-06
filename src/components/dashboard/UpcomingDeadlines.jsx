import { CalendarClock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PriorityBadge } from '../common/Badge';
import { formatShortDate, isOverdue, isDueSoon } from '../../utils/dateUtils';
import { PROJECT_COLORS } from '../../utils/seedData';

export function UpcomingDeadlines({ tasks, getProjectById, onSelectTask }) {
  const upcoming = tasks
    .filter((t) => t.status !== 'done' && t.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Upcoming Deadlines
          </h2>
        </div>
        <Link
          to="/calendar"
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          Calendar <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <CheckCircle2 className="mb-2 h-8 w-8 text-emerald-500/80" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            All caught up!
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            No pending tasks with upcoming deadlines.
          </p>
        </div>
      ) : (
        <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {upcoming.map((task) => {
            const project = getProjectById(task.projectId);
            const colorObj =
              PROJECT_COLORS.find((c) => c.id === project?.color) || PROJECT_COLORS[0];
            const overdue = isOverdue(task.dueDate, task.status);
            const soon = isDueSoon(task.dueDate, task.status);

            return (
              <button
                key={task.id}
                type="button"
                onClick={() => onSelectTask(task)}
                className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 rounded-xl px-2 -mx-2 cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                    {task.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className={`h-2 w-2 rounded-full ${colorObj.bg}`} />
                    <span className="truncate">{project?.name || 'Unassigned'}</span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <PriorityBadge priority={task.priority} />
                  <span
                    className={`text-[11px] font-medium tabular-nums ${
                      overdue
                        ? 'text-rose-600 dark:text-rose-400'
                        : soon
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {overdue ? 'Overdue · ' : ''}
                    {formatShortDate(task.dueDate)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
