export function GraduationCapLogo({ className = "h-12 w-12" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M32 14L6 26L32 38L58 26L32 14Z" fill="#FFFFFF" />
      <path
        d="M17 31.5V43C17 47 23.7 50.5 32 50.5C40.3 50.5 47 47 47 43V31.5L32 38.5L17 31.5Z"
        fill="#E2E8F0"
      />
      <path
        d="M52 28.5V43"
        stroke="#F59E0B"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="52" cy="45" r="3" fill="#FACC15" />
    </svg>
  );
}

export function HomeIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z" />
    </svg>
  );
}

export function UsersIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 19v-1.5a4 4 0 00-4-4H6a4 4 0 00-4 4V19" />
      <circle cx="9" cy="7.5" r="3.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M22 19v-1.5a3.5 3.5 0 00-2.6-3.38M16.5 4.2a3.5 3.5 0 010 6.6" />
    </svg>
  );
}

export function TeacherIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <circle cx="12" cy="7.5" r="3.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 20a7 7 0 0114 0" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 14v5" />
    </svg>
  );
}

export function QuestionCircleIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 9.25a2.6 2.6 0 014.8 1.3c0 1.7-2.3 2.15-2.3 3.7" />
      <circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SubjectsIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <rect x="4" y="3.5" width="16" height="17" rx="2" />
      <path strokeLinecap="round" d="M8 3.5v17M11.5 8h5M11.5 11.5h5M11.5 15h3.5" />
    </svg>
  );
}

export function ExamsIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 3.5h7.5L19 8v12.5a1 1 0 01-1 1H7a1 1 0 01-1-1v-16a1 1 0 011-1z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.5 3.5V8H19M9.5 12h6M9.5 15.5h4.5" />
    </svg>
  );
}

export function ReportsIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M6.5 16v-4M11.5 16V9.5M16.5 16V6" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 9.5l5-4 3.5 2.5 5-4" />
    </svg>
  );
}

export function SettingsIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33h.08a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82v.08a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"
      />
    </svg>
  );
}

export function LogoutIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l5-5-5-5M15 12H4" />
    </svg>
  );
}

export function EyeIcon({ off = false, className = "h-5 w-5" }) {
  if (off) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.58 10.58a2 2 0 002.83 2.83M9.88 4.24A10.4 10.4 0 0112 4c5.5 0 9.5 4.5 10.5 8a10.7 10.7 0 01-3.16 4.78M6.61 6.61A10.7 10.7 0 001.5 12C2.5 15.5 6.5 20 12 20a10.3 10.3 0 004.39-.96" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M1.5 12C2.5 7.5 6.8 4 12 4s9.5 3.5 10.5 8c-1 4.5-5.3 8-10.5 8S2.5 16.5 1.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
