import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { STORAGE_KEYS, readStorage, writeStorage, generateId } from '../utils/storage';
import { createSeedData, DEFAULT_PROFILE, DEFAULT_PREFERENCES, KANBAN_COLUMNS } from '../utils/seedData';

const TaskFlowContext = createContext(null);

function loadInitialWorkspace() {
  const initialized = readStorage(STORAGE_KEYS.INITIALIZED, false);
  if (!initialized) {
    const seed = createSeedData();
    writeStorage(STORAGE_KEYS.PROJECTS, seed.projects);
    writeStorage(STORAGE_KEYS.TASKS, seed.tasks);
    writeStorage(STORAGE_KEYS.ACTIVITIES, seed.activities);
    writeStorage(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
    writeStorage(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);
    writeStorage(STORAGE_KEYS.INITIALIZED, true);
    return {
      projects: seed.projects,
      tasks: seed.tasks,
      activities: seed.activities,
      profile: DEFAULT_PROFILE,
      preferences: DEFAULT_PREFERENCES,
    };
  }

  const rawProjects = readStorage(STORAGE_KEYS.PROJECTS, []);
  const rawTasks = readStorage(STORAGE_KEYS.TASKS, []);
  const rawActivities = readStorage(STORAGE_KEYS.ACTIVITIES, []);
  const rawProfile = readStorage(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
  const rawPreferences = readStorage(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);

  const safeProjects = Array.isArray(rawProjects) ? rawProjects : [];
  const safeTasks = Array.isArray(rawTasks) ? rawTasks : [];
  const safeActivities = Array.isArray(rawActivities) ? rawActivities : [];
  const safeProfile =
    rawProfile && typeof rawProfile === 'object'
      ? { ...DEFAULT_PROFILE, ...rawProfile }
      : DEFAULT_PROFILE;
  const safePreferences =
    rawPreferences && typeof rawPreferences === 'object'
      ? { ...DEFAULT_PREFERENCES, ...rawPreferences }
      : DEFAULT_PREFERENCES;

  return {
    projects: safeProjects,
    tasks: safeTasks,
    activities: safeActivities,
    profile: safeProfile,
    preferences: safePreferences,
  };
}

export function TaskFlowProvider({ children }) {
  const initial = useMemo(() => loadInitialWorkspace(), []);
  const [projects, setProjects] = useState(initial.projects);
  const [tasks, setTasks] = useState(initial.tasks);
  const [activities, setActivities] = useState(initial.activities);
  const [profile, setProfile] = useState(initial.profile);
  const [preferences, setPreferences] = useState(initial.preferences);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 180);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROJECTS, projects);
  }, [projects]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.TASKS, tasks);
  }, [tasks]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ACTIVITIES, activities);
  }, [activities]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PREFERENCES, preferences);
  }, [preferences]);

  const recordActivity = useCallback((type, message, projectName = 'Workspace') => {
    const entry = {
      id: generateId('act'),
      type,
      message,
      projectName,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [entry, ...prev].slice(0, 30));
  }, []);

  const getProjectById = useCallback(
    (projectId) => projects.find((p) => p.id === projectId) || null,
    [projects]
  );

  const createProject = useCallback(
    (data) => {
      const newProject = {
        id: generateId('proj'),
        name: data.name.trim(),
        description: (data.description || '').trim(),
        color: data.color || 'indigo',
        status: data.status || 'active',
        dueDate: data.dueDate || '',
        createdAt: new Date().toISOString(),
      };
      setProjects((prev) => [newProject, ...prev]);
      recordActivity('project_created', `Created project "${newProject.name}"`, newProject.name);
      return newProject;
    },
    [recordActivity]
  );

  const updateProject = useCallback(
    (id, updates) => {
      const existing = projects.find((p) => p.id === id);
      if (!existing) return;

      const updatedName =
        updates.name !== undefined ? updates.name.trim() : existing.name;

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          return {
            ...p,
            ...updates,
            name: updatedName,
            description:
              updates.description !== undefined
                ? updates.description.trim()
                : p.description,
          };
        })
      );

      const msg =
        updates.status === 'completed' && existing.status !== 'completed'
          ? `Marked project "${updatedName}" as Completed`
          : `Updated project "${updatedName}"`;
      recordActivity(
        updates.status === 'completed' && existing.status !== 'completed'
          ? 'project_completed'
          : 'project_updated',
        msg,
        updatedName
      );
    },
    [projects, recordActivity]
  );

  const deleteProject = useCallback(
    (id) => {
      const target = projects.find((p) => p.id === id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setTasks((prev) => prev.filter((t) => t.projectId !== id));
      setPreferences((prev) =>
        prev.defaultProjectFilter === id
          ? { ...prev, defaultProjectFilter: 'all' }
          : prev
      );
      if (target) {
        recordActivity('project_deleted', `Deleted project "${target.name}"`, 'Workspace');
      }
    },
    [projects, recordActivity]
  );

  const createTask = useCallback(
    (data) => {
      const status = data.status || 'todo';
      const columnCount = tasks.filter((t) => t.status === status).length;
      const newTask = {
        id: generateId('task'),
        projectId: data.projectId,
        title: data.title.trim(),
        description: (data.description || '').trim(),
        status,
        priority: data.priority || preferences.defaultPriority || 'medium',
        dueDate: data.dueDate || '',
        createdAt: new Date().toISOString(),
        order: columnCount,
      };
      setTasks((prev) => [...prev, newTask]);
      const proj = projects.find((p) => p.id === data.projectId);
      recordActivity('task_created', `Created task "${newTask.title}"`, proj?.name || 'Workspace');
      return newTask;
    },
    [tasks, projects, preferences.defaultPriority, recordActivity]
  );

  const updateTask = useCallback(
    (id, updates) => {
      const existing = tasks.find((t) => t.id === id);
      if (!existing) return;
      const proj = projects.find((p) => p.id === (updates.projectId || existing.projectId));

      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          return {
            ...t,
            ...updates,
            title: updates.title !== undefined ? updates.title.trim() : t.title,
            description: updates.description !== undefined ? updates.description.trim() : t.description,
          };
        })
      );

      if (updates.status && updates.status !== existing.status) {
        const col = KANBAN_COLUMNS.find((c) => c.id === updates.status);
        recordActivity(
          'task_moved',
          `Moved "${updates.title || existing.title}" to ${col?.title || updates.status}`,
          proj?.name || 'Workspace'
        );
      } else {
        recordActivity(
          'task_updated',
          `Updated task "${updates.title || existing.title}"`,
          proj?.name || 'Workspace'
        );
      }
    },
    [tasks, projects, recordActivity]
  );

  const moveTask = useCallback(
    (taskId, targetStatus, targetIndex = null) => {
      const movingTask = tasks.find((t) => t.id === taskId);
      if (!movingTask) return;

      const sourceStatus = movingTask.status;
      const proj = projects.find((p) => p.id === movingTask.projectId);

      setTasks((prev) => {
        const currentMoving = prev.find((t) => t.id === taskId);
        if (!currentMoving) return prev;

        const withoutMoving = prev.filter((t) => t.id !== taskId);
        const destTasks = withoutMoving
          .filter((t) => t.status === targetStatus)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

        const updatedMoving = { ...currentMoving, status: targetStatus };
        const insertAt =
          targetIndex === null || targetIndex < 0 || targetIndex > destTasks.length
            ? destTasks.length
            : targetIndex;

        destTasks.splice(insertAt, 0, updatedMoving);
        const reorderedDest = destTasks.map((t, idx) => ({ ...t, order: idx }));

        const otherTasks = withoutMoving.filter((t) => t.status !== targetStatus);
        return [...otherTasks, ...reorderedDest];
      });

      if (sourceStatus !== targetStatus) {
        const col = KANBAN_COLUMNS.find((c) => c.id === targetStatus);
        recordActivity(
          'task_moved',
          `Moved "${movingTask.title}" to ${col?.title || targetStatus}`,
          proj?.name || 'Workspace'
        );
      }
    },
    [tasks, projects, recordActivity]
  );

  const deleteTask = useCallback(
    (id) => {
      const target = tasks.find((t) => t.id === id);
      const proj = target ? projects.find((p) => p.id === target.projectId) : null;
      setTasks((prev) => prev.filter((t) => t.id !== id));
      if (target) {
        recordActivity('task_deleted', `Deleted task "${target.title}"`, proj?.name || 'Workspace');
      }
    },
    [tasks, projects, recordActivity]
  );

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => ({ ...prev, ...updates }));
      recordActivity('settings_updated', 'Updated profile settings', 'Account');
    },
    [recordActivity]
  );

  const updatePreferences = useCallback((updates) => {
    setPreferences((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetDemoData = useCallback(() => {
    const seed = createSeedData();
    setProjects(seed.projects);
    setTasks(seed.tasks);
    setActivities(seed.activities);
    setPreferences((prev) => ({ ...prev, defaultProjectFilter: 'all' }));
    writeStorage(STORAGE_KEYS.INITIALIZED, true);
  }, []);

  const clearAllData = useCallback(() => {
    setProjects([]);
    setTasks([]);
    setActivities([]);
    setPreferences((prev) => ({ ...prev, defaultProjectFilter: 'all' }));
  }, []);

  const importWorkspaceData = useCallback(
    (data) => {
      if (!data || !Array.isArray(data.projects) || !Array.isArray(data.tasks)) {
        throw new Error('Invalid workspace backup file.');
      }
      setProjects(data.projects);
      setTasks(data.tasks);
      if (Array.isArray(data.activities)) setActivities(data.activities);
      if (data.profile && typeof data.profile === 'object') {
        setProfile((prev) => ({ ...prev, ...data.profile }));
      }
      if (data.preferences && typeof data.preferences === 'object') {
        const nextFilter = data.preferences.defaultProjectFilter;
        const filterValid =
          !nextFilter ||
          nextFilter === 'all' ||
          data.projects.some((p) => p.id === nextFilter);
        setPreferences((prev) => ({
          ...prev,
          ...data.preferences,
          defaultProjectFilter: filterValid ? nextFilter || 'all' : 'all',
        }));
      }
      recordActivity('workspace_imported', 'Imported workspace backup', 'Workspace');
    },
    [recordActivity]
  );

  const getProjectStats = useCallback(
    (projectId) => {
      const projTasks = tasks.filter((t) => t.projectId === projectId);
      const total = projTasks.length;
      const completed = projTasks.filter((t) => t.status === 'done').length;
      const inProgress = projTasks.filter((t) => t.status === 'in_progress').length;
      const todo = projTasks.filter((t) => t.status === 'todo').length;
      const backlog = projTasks.filter((t) => t.status === 'backlog').length;
      const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
      return { total, completed, inProgress, todo, backlog, percentage };
    },
    [tasks]
  );

  const value = {
    projects,
    tasks,
    activities,
    profile,
    preferences,
    isLoading,
    getProjectById,
    getProjectStats,
    createProject,
    updateProject,
    deleteProject,
    createTask,
    updateTask,
    moveTask,
    deleteTask,
    updateProfile,
    updatePreferences,
    resetDemoData,
    clearAllData,
    importWorkspaceData,
  };

  return <TaskFlowContext.Provider value={value}>{children}</TaskFlowContext.Provider>;
}

export function useTaskFlow() {
  const ctx = useContext(TaskFlowContext);
  if (!ctx) throw new Error('useTaskFlow must be used within a TaskFlowProvider');
  return ctx;
}
