import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plus, RotateCcw, FolderPlus } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { SearchInput } from '../components/common/SearchInput';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { KanbanColumn } from '../components/kanban/KanbanColumn';
import { TaskFormModal } from '../components/kanban/TaskFormModal';
import { KANBAN_COLUMNS, PRIORITY_OPTIONS } from '../utils/seedData';

export function KanbanPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    projects,
    tasks,
    preferences,
    getProjectById,
    createTask,
    updateTask,
    moveTask,
    deleteTask,
  } = useTaskFlow();
  const { toast } = useToast();

  const resolveDefaultProject = useCallback(() => {
    const def = preferences.defaultProjectFilter;
    if (!def || def === 'all') return 'all';
    return projects.some((p) => p.id === def) ? def : 'all';
  }, [preferences.defaultProjectFilter, projects]);

  const [projectFilter, setProjectFilter] = useState(
    () => searchParams.get('project') || resolveDefaultProject()
  );
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [defaultModalStatus, setDefaultModalStatus] = useState('todo');
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const urlProject = searchParams.get('project');
  const urlSearch = searchParams.get('search');

  useEffect(() => {
    if (urlProject) {
      setProjectFilter(projects.some((p) => p.id === urlProject) ? urlProject : 'all');
    } else {
      setProjectFilter(resolveDefaultProject());
    }
    setSearch(urlSearch || '');
  }, [urlProject, urlSearch, projects, resolveDefaultProject]);

  const handleProjectFilterChange = (nextProject) => {
    setProjectFilter(nextProject);
    const nextParams = new URLSearchParams(searchParams);
    if (nextProject === 'all') {
      nextParams.delete('project');
    } else {
      nextParams.set('project', nextProject);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleSearchChange = (nextSearch) => {
    setSearch(nextSearch);
    if (searchParams.has('search')) {
      const nextParams = new URLSearchParams(searchParams);
      if (nextSearch) {
        nextParams.set('search', nextSearch);
      } else {
        nextParams.delete('search');
      }
      setSearchParams(nextParams, { replace: true });
    }
  };

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesProject = projectFilter === 'all' || t.projectId === projectFilter;
      const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q);
      return matchesProject && matchesPriority && matchesStatus && matchesQuery;
    });
  }, [tasks, projectFilter, priorityFilter, statusFilter, search]);

  const visibleColumns = useMemo(() => {
    if (statusFilter === 'all') return KANBAN_COLUMNS;
    return KANBAN_COLUMNS.filter((c) => c.id === statusFilter);
  }, [statusFilter]);

  const hasActiveFilters =
    projectFilter !== 'all' || priorityFilter !== 'all' || statusFilter !== 'all' || search !== '';

  const handleResetFilters = () => {
    setProjectFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
    setSearch('');
    setSearchParams({}, { replace: true });
  };

  const handleOpenCreate = (columnStatus = 'todo') => {
    setEditingTask(null);
    setDefaultModalStatus(columnStatus);
    setTaskModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSubmitTask = (data) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      toast.success('Task updated', `"${data.title.trim()}" changes saved.`);
    } else {
      createTask(data);
      toast.success('Task created', `"${data.title.trim()}" added to board.`);
    }
  };

  const handleDropTask = (taskId, targetStatus, targetIndex = null) => {
    setDraggedTaskId(null);
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const statusChanged = task.status !== targetStatus;
    if (!statusChanged && targetIndex === null) return;

    // Map visible column index to full column index when filters are active
    let resolvedIndex = targetIndex;
    if (targetIndex !== null) {
      const fullColTasks = tasks
        .filter((t) => t.status === targetStatus && t.id !== taskId)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      const visibleColTasks = filteredTasks
        .filter((t) => t.status === targetStatus)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

      const anchorTask = visibleColTasks[targetIndex];
      if (anchorTask) {
        const idxInFull = fullColTasks.findIndex((t) => t.id === anchorTask.id);
        resolvedIndex = idxInFull >= 0 ? idxInFull : fullColTasks.length;
      } else {
        resolvedIndex = fullColTasks.length;
      }
    }

    moveTask(taskId, targetStatus, resolvedIndex);
    if (statusChanged) {
      const col = KANBAN_COLUMNS.find((c) => c.id === targetStatus);
      toast.success('Task moved', `Moved "${task.title}" to ${col?.title || targetStatus}.`);
    }
  };

  const handleMoveStatus = (task, targetStatus) => {
    if (task.status === targetStatus) return;
    const col = KANBAN_COLUMNS.find((c) => c.id === targetStatus);
    moveTask(task.id, targetStatus);
    toast.success('Task moved', `Moved "${task.title}" to ${col?.title || targetStatus}.`);
  };

  const handleRequestDelete = (task) => {
    if (!preferences.confirmBeforeDelete) {
      deleteTask(task.id);
      toast.info('Task deleted', `"${task.title}" was removed.`);
      return;
    }
    setDeletingTask(task);
  };

  const handleConfirmDelete = () => {
    if (!deletingTask) return;
    deleteTask(deletingTask.id);
    toast.info('Task deleted', `"${deletingTask.title}" was removed.`);
    setDeletingTask(null);
  };

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={FolderPlus}
        title="Create a project to start using the Kanban board"
        description="Tasks belong to projects. Add your first project and then organize tasks across Backlog, To Do, In Progress, and Done."
        action={
          <Link to="/projects">
            <Button>Go to My Projects</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Board Controls */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:flex-row xl:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={handleSearchChange}
            placeholder="Search tasks..."
            className="w-full sm:w-56"
          />

          <select
            value={projectFilter}
            onChange={(e) => handleProjectFilterChange(e.target.value)}
            aria-label="Filter by project"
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
            aria-label="Filter by priority"
            className="h-9.5 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Priorities</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label} Priority
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status column"
            className="h-9.5 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Columns</option>
            {KANBAN_COLUMNS.map((col) => (
              <option key={col.id} value={col.id}>
                {col.title}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 xl:justify-end">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing <strong className="text-slate-800 dark:text-slate-200">{filteredTasks.length}</strong>{' '}
            {filteredTasks.length === 1 ? 'task' : 'tasks'}
          </span>
          <Button onClick={() => handleOpenCreate('todo')}>
            <Plus className="h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Kanban Columns */}
      <div
        className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${
          visibleColumns.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-2'
        }`}
      >
        {visibleColumns.map((column) => {
          const columnTasks = filteredTasks
            .filter((t) => t.status === column.id)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

          return (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={columnTasks}
              getProjectById={getProjectById}
              compact={preferences.compactBoardCards}
              draggedTaskId={draggedTaskId}
              onDragStartTask={(id) => setDraggedTaskId(id)}
              onDragEndTask={() => setDraggedTaskId(null)}
              onDropTask={handleDropTask}
              onAddTask={handleOpenCreate}
              onEditTask={handleOpenEdit}
              onDeleteTask={handleRequestDelete}
              onMoveStatus={handleMoveStatus}
            />
          );
        })}
      </div>

      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmitTask}
        onDelete={handleRequestDelete}
        initialTask={editingTask}
        defaultStatus={defaultModalStatus}
        defaultProjectId={projectFilter}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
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
