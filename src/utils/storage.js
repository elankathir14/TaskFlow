export const STORAGE_KEYS = {
  PROJECTS: 'taskflow_v1_projects',
  TASKS: 'taskflow_v1_tasks',
  ACTIVITIES: 'taskflow_v1_activities',
  PROFILE: 'taskflow_v1_profile',
  PREFERENCES: 'taskflow_v1_preferences',
  THEME: 'taskflow_v1_theme',
  INITIALIZED: 'taskflow_v1_initialized',
};

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to read localStorage key "${key}":`, err);
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to write localStorage key "${key}":`, err);
  }
}

export function generateId(prefix = 'tf') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
