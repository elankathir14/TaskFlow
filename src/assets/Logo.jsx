export function TaskFlowLogo({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tfGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#tfGrad)" />
      <rect x="7" y="9" width="6" height="18" rx="2.5" fill="white" fillOpacity="0.95" />
      <rect x="15" y="9" width="6" height="13" rx="2.5" fill="white" fillOpacity="0.8" />
      <rect x="23" y="9" width="6" height="8" rx="2.5" fill="white" fillOpacity="0.65" />
      <circle cx="26" cy="23" r="3" fill="#38BDF8" />
    </svg>
  );
}
