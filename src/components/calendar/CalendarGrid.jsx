import { getMonthGrid } from '../../utils/dateUtils';
import { Plus } from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const PRIORITY_PILL = {
  high: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  medium:
    'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  low: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
};

export function CalendarGrid({ year, month, tasksByDate, onSelectDay, onSelectTask }) {
  const cells = getMonthGrid(year, month);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-slate-200/80 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/60">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800">
        {cells.map((cell) => {
          const dayTasks = tasksByDate.get(cell.iso) || [];
          const visibleTasks = dayTasks.slice(0, 3);
          const extraCount = dayTasks.length - visibleTasks.length;

          return (
            <div
              key={cell.iso}
              onClick={() => onSelectDay(cell.iso)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDay(cell.iso);
                }
              }}
              className={`group relative flex min-h-[84px] flex-col p-1 transition-colors sm:min-h-[124px] sm:p-2 cursor-pointer ${
                cell.inCurrentMonth
                  ? 'bg-white hover:bg-slate-50/70 dark:bg-slate-900 dark:hover:bg-slate-800/40'
                  : 'bg-slate-50/60 text-slate-400 hover:bg-slate-100/70 dark:bg-slate-950/50 dark:text-slate-600 dark:hover:bg-slate-900/60'
              }`}
            >
              <div className="mb-1 flex items-center justify-between sm:mb-1.5">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums sm:h-6 sm:w-6 sm:text-xs ${
                    cell.isToday
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : cell.inCurrentMonth
                        ? 'text-slate-700 dark:text-slate-200'
                        : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {cell.dayNumber}
                </span>

                <span className="hidden rounded-md p-0.5 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-300 sm:inline-flex">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </div>

              {/* Mobile compact indicators */}
              {dayTasks.length > 0 && (
                <div className="mt-0.5 flex flex-wrap gap-1 sm:hidden">
                  {dayTasks.slice(0, 4).map((task) => (
                    <span
                      key={task.id}
                      className={`h-1.5 w-1.5 rounded-full ${
                        task.status === 'done'
                          ? 'bg-slate-300 dark:bg-slate-600'
                          : task.priority === 'high'
                            ? 'bg-rose-500'
                            : task.priority === 'medium'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                      }`}
                    />
                  ))}
                  {dayTasks.length > 4 && (
                    <span className="text-[9px] font-semibold leading-none text-indigo-600 dark:text-indigo-400">
                      +{dayTasks.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Desktop / Tablet task pills */}
              <div className="hidden space-y-1 sm:block">
                {visibleTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTask(task);
                    }}
                    title={task.title}
                    className={`block w-full truncate rounded-md border px-1.5 py-0.5 text-left text-[11px] font-medium transition-opacity hover:opacity-85 cursor-pointer ${
                      PRIORITY_PILL[task.priority] || PRIORITY_PILL.medium
                    } ${task.status === 'done' ? 'line-through opacity-60' : ''}`}
                  >
                    {task.title}
                  </button>
                ))}

                {extraCount > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDay(cell.iso);
                    }}
                    className="block w-full px-1 text-left text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
                  >
                    +{extraCount} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
