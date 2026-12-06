import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { CalendarGrid } from '../components/calendar/CalendarGrid';
import { DayTasksModal } from '../components/calendar/DayTasksModal';
import { TaskFormModal } from '../components/kanban/TaskFormModal';
import { PRIORITY_OPTIONS } from '../utils/seedData';
import { toISODate } from '../utils/dateUtils';

export function CalendarPage() {
  const {
    projects,
    tasks,
    preferences,
    getProjectById,
    createTask,
    updateTask,
    deleteTask,
  } = useTaskFlow();
  const { toast } = useToast();

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [projectFilter, setProjectFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [selectedDayISO, setSelectedDayISO] = useState(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [defaultDueDate, setDefaultDueDate] = useState(toISODate());

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  };

  const tasksByDate = useMemo(() => {
    const map = new Map();
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      if (!preferences.showCompletedOnCalendar && t.status === 'done') return;
      if (projectFilter !== 'all' && t.projectId !== projectFilter) return;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return;

      const list = map.get(t.dueDate) || [];
      list.push(t);
      map.set(t.dueDate, list);
    });
    return map;
  }, [tasks, preferences.showCompletedOnCalendar, projectFilter, priorityFilter]);

  const monthTaskCount = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    let count = 0;
    tasksByDate.forEach((list, dateISO) => {
      if (dateISO.startsWith(prefix)) count += list.length;
    });
    return count;
  }, [tasksByDate, viewYear, viewMonth]);

  const selectedDayTasks = selectedDayISO ? tasksByDate.get(selectedDayISO) || [] : [];

  const handleOpenCreateForDate = (iso) => {
    setSelectedDayISO(null);
    setEditingTask(null);
    setDefaultDueDate(iso || toISODate());
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setSelectedDayISO(null);
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSubmitTask = (data) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      toast.success('Task updated', `"${data.title.trim()}" saved.`);
    } else {
      createTask(data);
      toast.success('Task scheduled', `"${data.title.trim()}" added to calendar.`);
    }
  };

  const handleRequestDeleteTask = (task) => {
    setSelectedDayISO(null);
    if (!preferences.confirmBeforeDelete) {
      deleteTask(task.id);
      toast.info('Task deleted', `"${task.title}" was removed.`);
      return;
    }
    setDeletingTask(task);
  };

  const handleConfirmDeleteTask = () => {
    if (!deletingTask) return;
    deleteTask(deletingTask.id);
    toast.info('Task deleted', `"${deletingTask.title}" was removed.`);
    setDeletingTask(null);
  };

  const handleToggleDone = (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    updateTask(task.id, { status: nextStatus });
    toast.success(
      nextStatus === 'done' ? 'Task completed' : 'Task reopened',
      `"${task.title}" marked as ${nextStatus === 'done' ? 'Done' : 'To Do'}.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Calendar Header Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleGoToday}
              className="rounded-lg px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {monthLabel}
            </h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {monthTaskCount} due
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            aria-label="Filter calendar by project"
            className="h-9.5 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter calendar by priority"
            className="h-9.5 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Priorities</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label} Priority
              </option>
            ))}
          </select>

          <Button onClick={() => handleOpenCreateForDate(toISODate())} disabled={projects.length === 0}>
            <Plus className="h-4 w-4" />
            Schedule Task
          </Button>
        </div>
      </div>

      {/* Calendar Month Grid */}
      <CalendarGrid
        year={viewYear}
        month={viewMonth}
        tasksByDate={tasksByDate}
        onSelectDay={(iso) => setSelectedDayISO(iso)}
        onSelectTask={handleOpenEditTask}
      />

      <DayTasksModal
        isOpen={Boolean(selectedDayISO)}
        dateISO={selectedDayISO}
        tasks={selectedDayTasks}
        hasProjects={projects.length > 0}
        getProjectById={getProjectById}
        onClose={() => setSelectedDayISO(null)}
        onAddTaskForDate={handleOpenCreateForDate}
        onEditTask={handleOpenEditTask}
        onDeleteTask={handleRequestDeleteTask}
        onToggleDone={handleToggleDone}
      />

      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmitTask}
        onDelete={handleRequestDeleteTask}
        initialTask={editingTask}
        defaultProjectId={projectFilter}
        defaultDueDate={defaultDueDate}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDeleteTask}
        title="Delete Task"
        message={
          deletingTask ? (
            <span>
              Are you sure you want to delete{' '}
              <strong className="text-slate-900 dark:text-white">{deletingTask.title}</strong>?
              This action cannot be undone.
            </span>
          ) : null
        }
        confirmLabel="Delete Task"
      />
    </div>
  );
}
