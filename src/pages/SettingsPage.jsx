import { useState, useRef, useEffect } from 'react';
import {
  User,
  Palette,
  Sliders,
  Database,
  Sun,
  Moon,
  Monitor,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Check,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useTaskFlow } from '../context/TaskFlowContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { PROJECT_COLORS, PRIORITY_OPTIONS } from '../utils/seedData';
import { toISODate } from '../utils/dateUtils';

function ToggleRow({ id, label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
        >
          {label}
        </label>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
          checked ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const {
    projects,
    tasks,
    activities,
    profile,
    preferences,
    updateProfile,
    updatePreferences,
    resetDemoData,
    clearAllData,
    importWorkspaceData,
  } = useTaskFlow();
  const { toast } = useToast();

  const [name, setName] = useState(profile.name || '');
  const [role, setRole] = useState(profile.role || '');
  const [email, setEmail] = useState(profile.email || '');
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor || 'indigo');
  const [profileErrors, setProfileErrors] = useState({});

  const [confirmAction, setConfirmAction] = useState(null); // 'reset' | 'clear' | null
  const fileInputRef = useRef(null);

  useEffect(() => {
    setName(profile.name || '');
    setRole(profile.role || '');
    setEmail(profile.email || '');
    setAvatarColor(profile.avatarColor || 'indigo');
  }, [profile]);

  const selectedAvatarObj =
    PROJECT_COLORS.find((c) => c.id === avatarColor) || PROJECT_COLORS[0];
  const initials = (name || 'TF')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const errs = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Display name must be at least 2 characters.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    updateProfile({
      name: name.trim(),
      role: role.trim(),
      email: email.trim(),
      avatarColor,
    });
    toast.success('Profile saved', 'Your account details have been updated.');
  };

  const handlePreferenceChange = (key, value, label) => {
    updatePreferences({ [key]: value });
    toast.info('Preference updated', label);
  };

  const handleExport = () => {
    const payload = {
      app: 'TaskFlow',
      exportedAt: new Date().toISOString(),
      projects,
      tasks,
      activities,
      profile,
      preferences,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskflow-backup-${toISODate()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Workspace exported', 'Backup JSON file downloaded.');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        importWorkspaceData(parsed);
        if (parsed.profile) {
          setName(parsed.profile.name || '');
          setRole(parsed.profile.role || '');
          setEmail(parsed.profile.email || '');
          setAvatarColor(parsed.profile.avatarColor || 'indigo');
        }
        toast.success('Backup restored', 'Projects and tasks imported successfully.');
      } catch (err) {
        toast.error('Import failed', err.message || 'Invalid JSON backup file.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmWorkspaceAction = () => {
    if (confirmAction === 'reset') {
      resetDemoData();
      toast.success('Demo data restored', 'Sample projects and tasks have been reloaded.');
    } else if (confirmAction === 'clear') {
      clearAllData();
      toast.info('Workspace cleared', 'All projects, tasks, and activity logs were removed.');
    }
    setConfirmAction(null);
  };

  const THEME_OPTIONS = [
    { id: 'light', label: 'Light', desc: 'Crisp bright surface', icon: Sun },
    { id: 'dark', label: 'Dark', desc: 'Low-glare slate mode', icon: Moon },
    { id: 'system', label: 'System', desc: 'Match OS preference', icon: Monitor },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Profile Settings */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <User className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Profile Settings
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage how your name and avatar appear across TaskFlow.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} noValidate className="mt-5 space-y-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-sm ${selectedAvatarObj.bg}`}
            >
              {initials}
            </div>
            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Avatar Accent Color
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {PROJECT_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setAvatarColor(c.id)}
                    aria-label={`Select ${c.label} avatar color`}
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${c.bg} text-white transition-transform hover:scale-110 cursor-pointer ${
                      avatarColor === c.id ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                    }`}
                  >
                    {avatarColor === c.id && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (profileErrors.name) setProfileErrors((p) => ({ ...p, name: undefined }));
                }}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                  profileErrors.name
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
                }`}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-rose-500">{profileErrors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-role"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Job Title / Role
              </label>
              <input
                id="profile-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Product Manager"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (profileErrors.email) setProfileErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="name@company.com"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 sm:max-w-md ${
                profileErrors.email
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
              }`}
            />
            {profileErrors.email && (
              <p className="mt-1 text-xs text-rose-500">{profileErrors.email}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Button type="submit">Save Profile</Button>
          </div>
        </form>
      </section>

      {/* Theme Appearance */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <Palette className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Appearance &amp; Theme
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose your preferred workspace color scheme.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTheme(opt.id);
                  toast.info('Theme updated', `Switched appearance to ${opt.label} mode.`);
                }}
                aria-pressed={active}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/15'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950/60 dark:hover:border-slate-600'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{opt.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Application Preferences */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Sliders className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Application Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize default task behavior, confirmations, and board density.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 border-b border-slate-100 pb-5 dark:border-slate-800 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pref-default-project"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Default Board Filter
            </label>
            <select
              id="pref-default-project"
              value={preferences.defaultProjectFilter}
              onChange={(e) =>
                handlePreferenceChange(
                  'defaultProjectFilter',
                  e.target.value,
                  'Default Kanban board filter updated.'
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="pref-default-priority"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Default Task Priority
            </label>
            <select
              id="pref-default-priority"
              value={preferences.defaultPriority}
              onChange={(e) =>
                handlePreferenceChange(
                  'defaultPriority',
                  e.target.value,
                  `New tasks will default to ${e.target.value} priority.`
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="divide-y divide-slate-100 pt-2 dark:divide-slate-800">
          <ToggleRow
            id="pref-confirm-delete"
            label="Confirm before deleting"
            description="Show a confirmation dialog before deleting projects or tasks."
            checked={preferences.confirmBeforeDelete}
            onChange={(val) =>
              handlePreferenceChange(
                'confirmBeforeDelete',
                val,
                val ? 'Delete confirmations enabled.' : 'Delete confirmations disabled.'
              )
            }
          />
          <ToggleRow
            id="pref-calendar-done"
            label="Show completed tasks on Calendar"
            description="Display tasks marked as Done in the monthly calendar grid."
            checked={preferences.showCompletedOnCalendar}
            onChange={(val) =>
              handlePreferenceChange(
                'showCompletedOnCalendar',
                val,
                val ? 'Completed tasks shown on calendar.' : 'Completed tasks hidden on calendar.'
              )
            }
          />
          <ToggleRow
            id="pref-compact-cards"
            label="Compact Kanban task cards"
            description="Hide task descriptions on the Kanban board for higher card density."
            checked={preferences.compactBoardCards}
            onChange={(val) =>
              handlePreferenceChange(
                'compactBoardCards',
                val,
                val ? 'Compact board cards enabled.' : 'Standard board cards enabled.'
              )
            }
          />
        </div>
      </section>

      {/* Workspace Data Management */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <Database className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Workspace Data &amp; Backup
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All data is persisted locally in your browser. Export backups or reset anytime.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export JSON Backup
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Import workspace JSON"
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4" />
            Import Backup
          </Button>

          <Button variant="secondary" onClick={() => setConfirmAction('reset')}>
            <RotateCcw className="h-4 w-4" />
            Restore Demo Data
          </Button>

          <Button variant="danger" onClick={() => setConfirmAction('clear')}>
            <Trash2 className="h-4 w-4" />
            Clear All Data
          </Button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmWorkspaceAction}
        title={confirmAction === 'reset' ? 'Restore Sample Demo Data' : 'Clear All Workspace Data'}
        message={
          confirmAction === 'reset'
            ? 'This will replace your current projects, tasks, and activity log with the default TaskFlow demo workspace.'
            : 'This will permanently delete all projects, tasks, and activity history from your browser storage.'
        }
        confirmLabel={confirmAction === 'reset' ? 'Restore Demo Data' : 'Clear Everything'}
        variant={confirmAction === 'reset' ? 'primary' : 'danger'}
      />
    </div>
  );
}
