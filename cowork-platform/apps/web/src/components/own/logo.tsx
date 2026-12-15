// logo.tsx
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 shadow-sm">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 text-white" fill="currentColor" aria-hidden="true">
          <rect x="3" y="4" width="4.5" height="16" rx="1.2" />
          <rect x="9.75" y="4" width="4.5" height="10" rx="1.2" />
          <rect x="16.5" y="4" width="4.5" height="13" rx="1.2" />
        </svg>
      </span>
      Cowork
    </span>
  );
}