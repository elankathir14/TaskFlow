import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { TaskFormModal } from '../components/kanban/TaskFormModal';
import { useTaskFlow } from '../context/TaskFlowContext';
import { useToast } from '../context/ToastContext';

export function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);

  const { createTask } = useTaskFlow();
  const { toast } = useToast();

  const handleQuickCreateTask = (data) => {
    createTask(data);
    toast.success('Task created', `"${data.title.trim()}" added to your board.`);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickNewTask={() => setQuickTaskOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <TaskFormModal
        isOpen={quickTaskOpen}
        onClose={() => setQuickTaskOpen(false)}
        onSubmit={handleQuickCreateTask}
      />
    </div>
  );
}
