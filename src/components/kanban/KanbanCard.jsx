import { useState } from 'react';
import { Calendar, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge } from '../common/Badge';
import { KANBAN_COLUMNS, PROJECT_COLORS } from '../../utils/seedData';
import { formatShortDate, isOverdue, isDueSoon } from '../../utils/dateUtils';

export function KanbanCard({
  task,
  index,
  project,
  compact = false,
  isDragging = false,
  onDragStart,
  onDragEnd,
  onDropOnCard,
  onEdit,
  onDelete,
  onMoveStatus,
}) {
  const [dropPosition, setDropPosition] = useState(null); // 'before' | 'after' | null

  const colorObj = PROJECT_COLORS.find((c) => c.id === project?.color) || PROJECT_COLORS[0];
  const overdue = isOverdue(task.dueDate, task.status);
  const soon = isDueSoon(task.dueDate, task.status);

  const handleCardDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const midpoint = rect.top + rect.height / 2;
    setDropPosition(e.clientY < midpoint ? 'before' : 'after');
  };

  const handleCardDragLeave = (e) => {
    if (!e.relatedTarget || !(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) {
      setDropPosition(null);
    }
  };

  const handleCardDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const draggedId = e.dataTransfer.getData('text/plain');
    const pos = dropPosition;
    setDropPosition(null);
    if (draggedId && draggedId !== task.id) {
      const targetIndex = pos === 'after' ? index + 1 : index;
      onDropOnCard?.(draggedId, task.status, targetIndex);
    }
  };

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
        onDragStart?.(task.id);
      }}
      onDragEnd={() => {
        setDropPosition(null);
        onDragEnd?.();
      }}
      onDragOver={handleCardDragOver}
      onDragLeave={handleCardDragLeave}
      onDrop={handleCardDrop}
      onClick={() => onEdit(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit(task);
        }
      }}
      className={`group relative rounded-xl border bg-white p-3.5 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:bg-slate-900 dark:hover:border-indigo-500/50 cursor-grab active:cursor-grabbing ${
        isDragging
          ? 'opacity-45 ring-2 ring-indigo-500/40 border-indigo-400'
          : 'border-slate-200/90 dark:border-slate-700/80'
      } ${
        dropPosition === 'before'
          ? 'border-t-2 border-t-indigo-500'
          : dropPosition === 'after'
            ? 'border-b-2 border-b-indigo-500'
            : ''
      }`}
    >
      {/* Top Row: Project tag & Quick actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-slate-400 dark:text-slate-600" />
          {project && (
            <span
              className={`inline-flex max-w-[140px] items-center gap-1.5 truncate rounded-md px-2 py-0.5 text-[11px] font-medium ${colorObj.soft}`}
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${colorObj.bg}`} />
              <span className="truncate">{project.name}</span>
            </span>
          )}
        </div>

        <div
          className="flex items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit task ${task.title}`}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete task ${task.title}`}
            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <h4
        className={`mt-2.5 text-sm font-semibold leading-snug ${
          task.status === 'done'
            ? 'text-slate-500 line-through dark:text-slate-400'
            : 'text-slate-900 dark:text-slate-100'
        }`}
      >
        {task.title}
      </h4>

      {!compact && task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {task.description}
        </p>
      )}

      {/* Footer: Priority, Due Date & Accessible Move Select */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
        <PriorityBadge priority={task.priority} />

        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                overdue
                  ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
                  : soon
                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Calendar className="h-3 w-3" />
              {formatShortDate(task.dueDate)}
            </span>
          )}

          <select
            value={task.status}
            onChange={(e) => onMoveStatus(task, e.target.value)}
            aria-label={`Move "${task.title}" to column`}
            title="Move column"
            className="h-6 rounded-md border border-slate-200 bg-slate-50 px-1.5 text-[11px] font-medium text-slate-600 hover:border-indigo-300 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            {KANBAN_COLUMNS.map((col) => (
              <option key={col.id} value={col.id}>
                {col.title}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
