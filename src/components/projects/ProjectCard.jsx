import { Link } from 'react-router-dom';
import { Calendar, Columns3, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '../common/Badge';
import { PROJECT_COLORS } from '../../utils/seedData';
import { formatDisplayDate } from '../../utils/dateUtils';

export function ProjectCard({ project, stats, viewMode = 'grid', onEdit, onDelete }) {
  const colorObj = PROJECT_COLORS.find((c) => c.id === project.color) || PROJECT_COLORS[0];

  if (viewMode === 'list') {
    return (
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-5">
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          <div className={`mt-1 h-10 w-1.5 shrink-0 rounded-full ${colorObj.bg}`} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-display text-base font-bold text-slate-900 dark:text-white">
                {project.name}
              </h3>
              <StatusBadge status={project.status} />
            </div>
            <p className="mt-1 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">
              {project.description || 'No description provided.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="w-36">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Progress</span>
              <span className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                {stats.percentage}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${colorObj.bg}`}
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span className="tabular-nums">
              {stats.completed}/{stats.total}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to={`/board?project=${project.id}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
            >
              <Columns3 className="h-3.5 w-3.5" />
              Board
            </Link>
            <button
              type="button"
              onClick={() => onEdit(project)}
              aria-label={`Edit ${project.name}`}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              aria-label={`Delete ${project.name}`}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className={`h-1.5 w-full ${colorObj.bg}`} />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <StatusBadge status={project.status} />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(project)}
              aria-label={`Edit ${project.name}`}
              title="Edit project"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              aria-label={`Delete ${project.name}`}
              title="Delete project"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
          {project.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {project.description || 'No description provided for this project.'}
        </p>

        {/* Progress Indicator */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              {stats.completed} of {stats.total} tasks completed
            </span>
            <span className="font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.percentage}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${colorObj.bg}`}
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>{project.dueDate ? formatDisplayDate(project.dueDate) : 'No target date'}</span>
          </div>

          <Link
            to={`/board?project=${project.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
          >
            <Columns3 className="h-3.5 w-3.5" />
            Open Board
          </Link>
        </div>
      </div>
    </article>
  );
}
