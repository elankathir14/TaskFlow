import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const STYLES = {
  success:
    'border-emerald-200/80 bg-white text-slate-900 dark:border-emerald-500/30 dark:bg-slate-900 dark:text-slate-100',
  error:
    'border-rose-200/80 bg-white text-slate-900 dark:border-rose-500/30 dark:bg-slate-900 dark:text-slate-100',
  info: 'border-blue-200/80 bg-white text-slate-900 dark:border-blue-500/30 dark:bg-slate-900 dark:text-slate-100',
  warning:
    'border-amber-200/80 bg-white text-slate-900 dark:border-amber-500/30 dark:bg-slate-900 dark:text-slate-100',
};

const ICON_COLORS = {
  success: 'text-emerald-500',
  error: 'text-rose-500',
  info: 'text-blue-500',
  warning: 'text-amber-500',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((t) => {
        const Icon = ICONS[t.type] || Info;
        return (
          <div
            key={t.id}
            className={`animate-toast-in flex items-start gap-3 rounded-2xl border p-4 shadow-lg shadow-slate-900/5 dark:shadow-black/30 ${STYLES[t.type] || STYLES.info}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${ICON_COLORS[t.type] || ICON_COLORS.info}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.message && (
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
