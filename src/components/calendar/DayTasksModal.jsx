import { Plus, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { formatDisplayDate } from '../../utils/dateUtils';

export function DayTasksModal({
  isOpen,
  dateISO,
  tasks,
  hasProjects = true,
  getProjectById,
  onClose,
  onAddTaskForDate,
  onEditTask,
  onDeleteTask,
  onToggleDone,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={dateISO ? formatDisplayDate(dateISO) : 'Day Schedule'}
      subtitle={`${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} scheduled for this date`}
    >
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            No tasks scheduled for this date yet.
          </p>
        ) : (
          tasks.map((task) => {
            const project = getProjectById(task.projectId);
            const isDone = task.status === 'done';
            return (
              <div
                key={task.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleDone(task)}
                    aria-label={isDone ? 'Mark as To Do' : 'Mark as Done'}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                    ) : (
                      <Circle className="h-4.5 w-4.5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold ${
                        isDone
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {project?.name || 'Workspace'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    aria-label={`Edit ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  {onDeleteTask && (
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task)}
                      aria-label={`Delete ${task.title}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        <Button onClick={() => onAddTaskForDate(dateISO)} disabled={!hasProjects}>
          <Plus className="h-4 w-4" />
          Add Task for Day
        </Button>
      </div>
    </Modal>
  );
}
