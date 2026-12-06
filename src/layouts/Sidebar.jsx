import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Columns3,
  CalendarDays,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
} from 'lucide-react';
import { TaskFlowLogo } from '../assets/Logo';
import { useTaskFlow } from '../context/TaskFlowContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'My Projects', icon: FolderKanban },
  { to: '/board', label: 'Kanban Board', icon: Columns3 },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { projects, tasks } = useTaskFlow();
  const activeProjects = projects.filter((p) => p.status === 'active').length;
  const openTasks = tasks.filter((t) => t.status !== 'done').length;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const navContent = (isMobile = false) => (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div
        className={`flex h-16 items-center border-b border-slate-200/70 px-4 dark:border-slate-800 ${
          collapsed && !isMobile ? 'justify-center' : 'justify-between'
        }`}
      >
        <NavLink
          to="/"
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <TaskFlowLogo className="h-8 w-8 shrink-0" />
          {(!collapsed || isMobile) && (
            <div className="flex flex-col">
              <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                TaskFlow
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Workspace
              </span>
            </div>
          )}
        </NavLink>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              className="hidden rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 lg:inline-flex cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && !isMobile && (
        <div className="hidden justify-center pt-3 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-4">
        {(!collapsed || isMobile) && (
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Menu
          </p>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={isMobile ? onCloseMobile : undefined}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  collapsed && !isMobile ? 'justify-center px-2' : ''
                } ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/10 to-indigo-600/10 text-indigo-700 shadow-xs ring-1 ring-indigo-500/15 dark:from-blue-500/15 dark:to-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/20'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                    }`}
                  />
                  {(!collapsed || isMobile) && <span>{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Workspace Summary Card */}
      {(!collapsed || isMobile) && (
        <div className="p-3">
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-blue-50/80 via-indigo-50/70 to-white p-3.5 dark:border-indigo-500/20 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Workspace Pulse</span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white/80 px-2.5 py-2 dark:bg-slate-950/60">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Active</p>
                <p className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {activeProjects} proj
                </p>
              </div>
              <div className="rounded-xl bg-white/80 px-2.5 py-2 dark:bg-slate-950/60">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Open</p>
                <p className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {openTasks} tasks
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200/80 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
