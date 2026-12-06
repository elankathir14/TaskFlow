import {
  Activity,
  PlusCircle,
  ArrowRightLeft,
  CheckCircle2,
  Pencil,
  Trash2,
  Settings,
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/dateUtils';

const ICON_MAP = {
  task_created: { icon: PlusCircle, color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400' },
  project_created: { icon: PlusCircle, color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400' },
  task_moved: { icon: ArrowRightLeft, color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400' },
  project_completed: { icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400' },
  task_updated: { icon: Pencil, color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400' },
  project_updated: { icon: Pencil, color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400' },
  task_deleted: { icon: Trash2, color: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400' },
  project_deleted: { icon: Trash2, color: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400' },
  settings_updated: { icon: Settings, color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
};

export function ActivityFeed({ activities }) {
  const recent = activities.slice(0, 6);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Recent Activity
          </h2>
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-500">Live log</span>
      </div>

      {recent.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Actions on projects and tasks will appear here.
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {recent.map((item) => {
            const cfg = ICON_MAP[item.type] || ICON_MAP.task_updated;
            const Icon = cfg.icon;
            return (
              <div key={item.id} className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${cfg.color}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-slate-700 dark:text-slate-200">
                    {item.message}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                    <span className="truncate font-medium text-slate-500 dark:text-slate-400">
                      {item.projectName}
                    </span>
                    <span>•</span>
                    <span className="shrink-0">{formatRelativeTime(item.timestamp)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
