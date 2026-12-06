import { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Sun, Moon, Plus, Search, FolderKanban, CheckSquare, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useTaskFlow } from '../context/TaskFlowContext';
import { Button } from '../components/common/Button';
import { PriorityBadge } from '../components/common/Badge';
import { PROJECT_COLORS } from '../utils/seedData';

const PAGE_TITLES = {
  '/': { title: 'Dashboard', subtitle: 'Overview of projects, deadlines, and progress' },
  '/projects': { title: 'My Projects', subtitle: 'Manage initiatives, milestones, and timelines' },
  '/board': { title: 'Kanban Board', subtitle: 'Drag and organize tasks across stages' },
  '/calendar': { title: 'Calendar', subtitle: 'Track task deadlines across the month' },
  '/settings': { title: 'Settings', subtitle: 'Profile, appearance, and workspace data' },
};

export function Header({ onOpenMobileMenu, onQuickNewTask }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { profile, projects, tasks } = useTaskFlow();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  const pageMeta = PAGE_TITLES[location.pathname] || PAGE_TITLES['/'];

  useEffect(() => {
    const handleClickOutside = (e) => {
      const inDesktop = searchRef.current && searchRef.current.contains(e.target);
      const inMobile = mobileSearchRef.current && mobileSearchRef.current.contains(e.target);
      if (!inDesktop && !inMobile) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { projects: [], tasks: [] };
    return {
      projects: projects
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
        )
        .slice(0, 4),
      tasks: tasks
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q)
        )
        .slice(0, 5),
    };
  }, [query, projects, tasks]);

  const avatarColorObj =
    PROJECT_COLORS.find((c) => c.id === profile.avatarColor) || PROJECT_COLORS[0];
  const initials = (profile.name || 'TF')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSelectProject = (projectId) => {
    navigate(`/board?project=${projectId}`);
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setQuery('');
  };

  const handleSelectTask = (task) => {
    navigate(`/board?project=${task.projectId}&search=${encodeURIComponent(task.title)}`);
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setQuery('');
  };

  const renderResultsDropdown = (widthClass = 'w-80') =>
    searchOpen &&
    query.trim() && (
      <div
        className={`animate-fade-in absolute right-0 mt-2 ${widthClass} z-40 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900`}
      >
        {searchResults.projects.length === 0 && searchResults.tasks.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No matching projects or tasks for &ldquo;{query}&rdquo;
          </div>
        ) : (
          <div className="max-h-80 overflow-y-auto p-2">
            {searchResults.projects.length > 0 && (
              <div className="mb-2">
                <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Projects
                </p>
                {searchResults.projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProject(p.id)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <FolderKanban className="h-4 w-4 shrink-0 text-indigo-500" />
                    <span className="truncate font-medium">{p.name}</span>
                  </button>
                ))}
              </div>
            )}

            {searchResults.tasks.length > 0 && (
              <div>
                <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Tasks
                </p>
                {searchResults.tasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTask(t)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <CheckSquare className="h-4 w-4 shrink-0 text-blue-500" />
                      <span className="truncate">{t.title}</span>
                    </span>
                    <PriorityBadge priority={t.priority} className="shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
              {pageMeta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
              {pageMeta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop Global Quick Search */}
          <div ref={searchRef} className="relative hidden md:block">
            <div className="relative w-64 lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchOpen(false);
                    e.currentTarget.blur();
                  }
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Jump to project or task..."
                aria-label="Global workspace search"
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:bg-slate-950"
              />
            </div>
            {renderResultsDropdown('w-80')}
          </div>

          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setSearchOpen(true);
            }}
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden cursor-pointer"
          >
            {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          {/* Quick New Task */}
          <Button size="sm" onClick={onQuickNewTask} className="h-9 px-3 sm:px-3.5">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New Task</span>
          </Button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Profile Pill */}
          <button
            type="button"
            onClick={() => navigate('/settings')}
            title={`${profile.name} — Open Settings`}
            className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white p-1 pr-1 sm:pr-2.5 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:hover:bg-slate-800 cursor-pointer"
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white ${avatarColorObj.bg}`}
            >
              {initials}
            </div>
            <span className="hidden max-w-28 truncate text-xs font-semibold text-slate-700 dark:text-slate-200 sm:inline">
              {profile.name}
            </span>
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Search Bar */}
      {mobileSearchOpen && (
        <div
          ref={mobileSearchRef}
          className="relative border-t border-slate-200/70 px-4 py-2.5 dark:border-slate-800 md:hidden"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              autoFocus
              value={query}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setMobileSearchOpen(false);
                  setSearchOpen(false);
                }
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Jump to project or task..."
              aria-label="Mobile workspace search"
              className="h-9.5 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          {renderResultsDropdown('left-4 right-4 w-auto')}
        </div>
      )}
    </header>
  );
}
