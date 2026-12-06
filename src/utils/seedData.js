import { addDaysISO } from './dateUtils';

export const PROJECT_COLORS = [
  { id: 'indigo', label: 'Indigo', hex: '#4F46E5', bg: 'bg-indigo-500', soft: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' },
  { id: 'blue', label: 'Ocean Blue', hex: '#2563EB', bg: 'bg-blue-600', soft: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300' },
  { id: 'cyan', label: 'Cyan', hex: '#0891B2', bg: 'bg-cyan-600', soft: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300' },
  { id: 'emerald', label: 'Emerald', hex: '#059669', bg: 'bg-emerald-600', soft: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
  { id: 'violet', label: 'Violet', hex: '#7C3AED', bg: 'bg-violet-600', soft: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300' },
  { id: 'amber', label: 'Amber', hex: '#D97706', bg: 'bg-amber-500', soft: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' },
];

export const KANBAN_COLUMNS = [
  { id: 'backlog', title: 'Backlog', dotClass: 'bg-slate-400', accentClass: 'border-slate-300 dark:border-slate-700' },
  { id: 'todo', title: 'To Do', dotClass: 'bg-blue-500', accentClass: 'border-blue-400/60 dark:border-blue-500/40' },
  { id: 'in_progress', title: 'In Progress', dotClass: 'bg-indigo-500', accentClass: 'border-indigo-400/60 dark:border-indigo-500/40' },
  { id: 'done', title: 'Done', dotClass: 'bg-emerald-500', accentClass: 'border-emerald-400/60 dark:border-emerald-500/40' },
];

export const PRIORITY_OPTIONS = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

export const PROJECT_STATUS_OPTIONS = [
  { id: 'active', label: 'Active' },
  { id: 'on_hold', label: 'On Hold' },
  { id: 'completed', label: 'Completed' },
];

export const DEFAULT_PROFILE = {
  name: 'Alex Morgan',
  role: 'Product Engineering Lead',
  email: 'alex.morgan@taskflow.io',
  avatarColor: 'indigo',
};

export const DEFAULT_PREFERENCES = {
  defaultProjectFilter: 'all',
  defaultPriority: 'medium',
  confirmBeforeDelete: true,
  showCompletedOnCalendar: true,
  compactBoardCards: false,
};

export function createSeedData() {
  const now = Date.now();
  const projects = [
    {
      id: 'proj_platform',
      name: 'TaskFlow Cloud v2.4',
      description: 'Core workspace performance upgrades, real-time sync engine, and unified search index.',
      color: 'indigo',
      status: 'active',
      dueDate: addDaysISO(14),
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 12).toISOString(),
    },
    {
      id: 'proj_design',
      name: 'Prism Design System',
      description: 'Standardize accessible tokens, dark mode contrast ratios, and reusable form primitives.',
      color: 'blue',
      status: 'active',
      dueDate: addDaysISO(9),
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 8).toISOString(),
    },
    {
      id: 'proj_onboarding',
      name: 'Self-Serve Onboarding',
      description: 'Interactive checklist, sample workspace templates, and guided team invitation flow.',
      color: 'cyan',
      status: 'active',
      dueDate: addDaysISO(21),
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 5).toISOString(),
    },
    {
      id: 'proj_audit',
      name: 'Q4 Security & SOC2',
      description: 'Complete audit log retention policies, SSO configuration review, and penetration testing.',
      color: 'emerald',
      status: 'completed',
      dueDate: addDaysISO(-2),
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 25).toISOString(),
    },
  ];

  const tasks = [
    {
      id: 'task_101',
      projectId: 'proj_platform',
      title: 'Implement optimistic drag-and-drop state persistence',
      description: 'Ensure Kanban column transitions persist immediately to storage with rollback safety.',
      status: 'done',
      priority: 'high',
      dueDate: addDaysISO(-1),
      createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
      order: 0,
    },
    {
      id: 'task_102',
      projectId: 'proj_platform',
      title: 'Optimize global command search indexing',
      description: 'Filter projects and tasks in under 15ms across 1,000+ records using memoized selectors.',
      status: 'in_progress',
      priority: 'high',
      dueDate: addDaysISO(1),
      createdAt: new Date(now - 1000 * 60 * 60 * 30).toISOString(),
      order: 0,
    },
    {
      id: 'task_103',
      projectId: 'proj_platform',
      title: 'Add workspace JSON export & restore validator',
      description: 'Validate imported schemas before hydrating projects, tasks, and preferences.',
      status: 'todo',
      priority: 'medium',
      dueDate: addDaysISO(4),
      createdAt: new Date(now - 1000 * 60 * 60 * 20).toISOString(),
      order: 0,
    },
    {
      id: 'task_104',
      projectId: 'proj_platform',
      title: 'Benchmark virtualized board scrolling',
      description: 'Profile frame rates with 200+ cards per column on mobile Safari and Chrome.',
      status: 'backlog',
      priority: 'low',
      dueDate: addDaysISO(10),
      createdAt: new Date(now - 1000 * 60 * 60 * 16).toISOString(),
      order: 0,
    },
    {
      id: 'task_201',
      projectId: 'proj_design',
      title: 'Audit WCAG AA contrast across dark theme surfaces',
      description: 'Verify slate-900 card surfaces and indigo badge readability under dark mode.',
      status: 'in_progress',
      priority: 'high',
      dueDate: addDaysISO(0),
      createdAt: new Date(now - 1000 * 60 * 60 * 36).toISOString(),
      order: 1,
    },
    {
      id: 'task_202',
      projectId: 'proj_design',
      title: 'Refine modal focus trap & Escape key behavior',
      description: 'Ensure all dialog modals support keyboard navigation and aria-labelledby attributes.',
      status: 'done',
      priority: 'medium',
      dueDate: addDaysISO(-3),
      createdAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
      order: 1,
    },
    {
      id: 'task_203',
      projectId: 'proj_design',
      title: 'Design empty state illustrations for calendar & board',
      description: 'Create cohesive icon-driven empty states with clear primary calls to action.',
      status: 'todo',
      priority: 'low',
      dueDate: addDaysISO(6),
      createdAt: new Date(now - 1000 * 60 * 60 * 14).toISOString(),
      order: 1,
    },
    {
      id: 'task_301',
      projectId: 'proj_onboarding',
      title: 'Build interactive sample project seed generator',
      description: 'Populate first-time workspaces with realistic sprints, deadlines, and progress metrics.',
      status: 'done',
      priority: 'medium',
      dueDate: addDaysISO(-2),
      createdAt: new Date(now - 1000 * 60 * 60 * 60).toISOString(),
      order: 2,
    },
    {
      id: 'task_302',
      projectId: 'proj_onboarding',
      title: 'Draft welcome checklist microcopy',
      description: 'Keep onboarding prompts concise, action-oriented, and dismissible.',
      status: 'todo',
      priority: 'medium',
      dueDate: addDaysISO(2),
      createdAt: new Date(now - 1000 * 60 * 60 * 10).toISOString(),
      order: 2,
    },
    {
      id: 'task_303',
      projectId: 'proj_onboarding',
      title: 'Prototype team role permissions matrix',
      description: 'Outline Admin, Editor, and Viewer capabilities for upcoming multi-user release.',
      status: 'backlog',
      priority: 'medium',
      dueDate: addDaysISO(12),
      createdAt: new Date(now - 1000 * 60 * 60 * 8).toISOString(),
      order: 1,
    },
    {
      id: 'task_401',
      projectId: 'proj_audit',
      title: 'Finalize encrypted backup retention policy',
      description: 'Signed off with compliance team; retention window set to 90 days.',
      status: 'done',
      priority: 'high',
      dueDate: addDaysISO(-5),
      createdAt: new Date(now - 1000 * 60 * 60 * 120).toISOString(),
      order: 3,
    },
    {
      id: 'task_402',
      projectId: 'proj_audit',
      title: 'Review dependency vulnerability report',
      description: 'All production packages audited with zero critical or high advisories.',
      status: 'done',
      priority: 'low',
      dueDate: addDaysISO(-4),
      createdAt: new Date(now - 1000 * 60 * 60 * 96).toISOString(),
      order: 4,
    },
  ];

  const activities = [
    {
      id: 'act_1',
      type: 'task_moved',
      message: 'Moved "Implement optimistic drag-and-drop state persistence" to Done',
      projectName: 'TaskFlow Cloud v2.4',
      timestamp: new Date(now - 1000 * 60 * 25).toISOString(),
    },
    {
      id: 'act_2',
      type: 'task_updated',
      message: 'Updated priority to High on "Audit WCAG AA contrast across dark theme surfaces"',
      projectName: 'Prism Design System',
      timestamp: new Date(now - 1000 * 60 * 95).toISOString(),
    },
    {
      id: 'act_3',
      type: 'project_completed',
      message: 'Marked project "Q4 Security & SOC2" as Completed',
      projectName: 'Q4 Security & SOC2',
      timestamp: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: 'act_4',
      type: 'task_created',
      message: 'Created task "Draft welcome checklist microcopy"',
      projectName: 'Self-Serve Onboarding',
      timestamp: new Date(now - 1000 * 60 * 60 * 10).toISOString(),
    },
  ];

  return { projects, tasks, activities };
}
