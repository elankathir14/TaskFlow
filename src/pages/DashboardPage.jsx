import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  ListChecks,
  CheckCircle2,
  Clock,
  Plus,
  Columns3,
  AlertCircle,
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { DashboardSkeleton } from '../components/common/Skeleton';
import { StatCard } from '../components/dashboard/StatCard';
import { TaskProgressChart } from '../components/dashboard/TaskProgressChart';
import { UpcomingDeadlines } from '../components/dashboard/UpcomingDeadlines';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { TaskFormModal } from '../components/kanban/TaskFormModal';
import { getGreeting, isOverdue, isDueSoon } from '../utils/dateUtils';

export function DashboardPage() {
  const {
    projects,
    tasks,
    activities,
    profile,
    preferences,
    isLoading,
    getProjectById,
    getProjectStats,
    createProject,
    updateTask,
    deleteTask,
  } = useTaskFlow();
  const { toast } = useToast();

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const metrics = useMemo(() => {
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === 'active').length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'done').length;
    const pendingTasks = totalTasks - completedTasks;
    const overdueCount = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;
    const dueSoonCount = tasks.filter((t) => isDueSoon(t.dueDate, t.status)).length;
    const completionPct =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    return {
      totalProjects,
      activeProjects,
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueCount,
      dueSoonCount,
      completionPct,
    };
  }, [projects, tasks]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleCreateProject = (data) => {
    createProject(data);
    toast.success('Project created', `"${data.name.trim()}" is ready for tasks.`);
  };

  const handleSaveTask = (data) => {
    if (!editingTask) return;
    updateTask(editingTask.id, data);
    toast.success('Task updated', `"${data.title.trim()}" has been saved.`);
  };

  const handleRequestDeleteTask = (task) => {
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

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-700 p-6 text-white shadow-lg shadow-indigo-600/15 dark:border-indigo-500/30 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-blue-400/20 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-blue-100/90">
              {todayLabel}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {getGreeting()}, {profile.name.split(' ')[0]}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-blue-100">
              You have{' '}
              <span className="font-semibold text-white">{metrics.pendingTasks} pending tasks</span>{' '}
              across{' '}
              <span className="font-semibold text-white">{metrics.activeProjects} active projects</span>
              {metrics.dueSoonCount > 0
                ? `, with ${metrics.dueSoonCount} due within the next 3 days.`
                : '.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setProjectModalOpen(true)}
              className="border-white/25 bg-white/15 text-white hover:bg-white/25 dark:border-white/25 dark:bg-white/15 dark:text-white dark:hover:bg-white/25"
            >
              <Plus className="h-4 w-4" />
              New Project
            </Button>
            <Link to="/board">
              <Button className="bg-white text-indigo-700 hover:bg-blue-50 shadow-sm from-white to-white hover:from-blue-50 hover:to-blue-50">
                <Columns3 className="h-4 w-4" />
                Open Board
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={metrics.totalProjects}
          subtitle={`${metrics.activeProjects} currently active`}
          icon={FolderKanban}
          accent="indigo"
        />
        <StatCard
          title="Total Tasks"
          value={metrics.totalTasks}
          subtitle="Across all Kanban columns"
          icon={ListChecks}
          accent="blue"
        />
        <StatCard
          title="Completed Tasks"
          value={metrics.completedTasks}
          subtitle="Tasks moved to Done"
          icon={CheckCircle2}
          accent="emerald"
          badge={
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              {metrics.completionPct}%
            </span>
          }
        />
        <StatCard
          title="Pending Tasks"
          value={metrics.pendingTasks}
          subtitle={
            metrics.overdueCount > 0
              ? `${metrics.overdueCount} overdue need attention`
              : 'All deadlines on track'
          }
          icon={Clock}
          accent="amber"
          badge={
            metrics.overdueCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                <AlertCircle className="h-3 w-3" />
                {metrics.overdueCount}
              </span>
            ) : null
          }
        />
      </section>

      {/* Chart + Deadlines + Activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TaskProgressChart
            tasks={tasks}
            projects={projects}
            getProjectStats={getProjectStats}
          />
        </div>
        <div className="lg:col-span-5">
          <UpcomingDeadlines
            tasks={tasks}
            getProjectById={getProjectById}
            onSelectTask={(task) => setEditingTask(task)}
          />
        </div>
      </section>

      <section>
        <ActivityFeed activities={activities} />
      </section>

      <ProjectFormModal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSubmit={handleCreateProject}
      />

      <TaskFormModal
        isOpen={Boolean(editingTask)}
        onClose={() => setEditingTask(null)}
        onSubmit={handleSaveTask}
        onDelete={handleRequestDeleteTask}
        initialTask={editingTask}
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
