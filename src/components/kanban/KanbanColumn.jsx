import { useState } from 'react';
import { Plus } from 'lucide-react';
import { KanbanCard } from './KanbanCard';

export function KanbanColumn({
  column,
  tasks,
  getProjectById,
  compact,
  draggedTaskId,
  onDropTask,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveStatus,
  onDragStartTask,
  onDragEndTask,
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    if (
      !e.relatedTarget ||
      !(e.relatedTarget instanceof Node) ||
      !e.currentTarget.contains(e.relatedTarget)
    ) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onDropTask(taskId, column.id, null);
    }
  };

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label={`${column.title} column`}
      className={`flex min-h-[220px] xl:min-h-[480px] flex-col rounded-2xl border bg-slate-100/75 p-3.5 transition-all duration-150 dark:bg-slate-900/60 ${
        isDragOver
          ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/30'
          : 'border-slate-200/80 dark:border-slate-800'
      }`}
    >
      {/* Column Header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${column.dotClass}`} />
          <h3 className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
            {column.title}
          </h3>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-semibold tabular-nums text-slate-600 shadow-xs dark:bg-slate-800 dark:text-slate-300">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(column.id)}
          aria-label={`Add task to ${column.title}`}
          title={`Add task to ${column.title}`}
          className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-white hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Tasks List */}
      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto pr-0.5">
        {tasks.length === 0 ? (
          <div
            className={`flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center transition-colors ${
              isDragOver
                ? 'border-indigo-400 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-950/20'
                : 'border-slate-300/70 dark:border-slate-700/70'
            }`}
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isDragOver ? 'Drop task here' : `No tasks in ${column.title}`}
            </p>
            <button
              type="button"
              onClick={() => onAddTask(column.id)}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add task
            </button>
          </div>
        ) : (
          tasks.map((task, idx) => (
            <KanbanCard
              key={task.id}
              task={task}
              index={idx}
              project={getProjectById(task.projectId)}
              compact={compact}
              isDragging={draggedTaskId === task.id}
              onDragStart={onDragStartTask}
              onDragEnd={onDragEndTask}
              onDropOnCard={(draggedId, targetStatus, targetIndex) => {
                setIsDragOver(false);
                onDropTask(draggedId, targetStatus, targetIndex);
              }}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onMoveStatus={onMoveStatus}
            />
          ))
        )}
      </div>
    </section>
  );
}
