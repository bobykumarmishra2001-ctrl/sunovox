export default function Logo({ compact = false, light = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          light ? 'bg-white/12 ring-1 ring-white/15' : 'bg-ink shadow-sm'
        }`}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <rect x="4" y="13" width="3" height="6" rx="1.5" fill="#F9D6A5" />
          <rect x="9.5" y="9" width="3" height="14" rx="1.5" fill="#D97706" />
          <rect x="15" y="5" width="3" height="22" rx="1.5" fill="#FFFFFF" />
          <rect x="20.5" y="10" width="3" height="12" rx="1.5" fill="#D97706" />
          <rect x="26" y="13.5" width="3" height="5" rx="1.5" fill="#15805D" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <div
            className={`font-display text-[17px] font-extrabold tracking-tight ${
              light ? 'text-white' : 'text-ink'
            }`}
          >
            SUNOVOX
          </div>
          <div
            className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              light ? 'text-white/65' : 'text-ink-subtle'
            }`}
          >
            Music Academy
          </div>
        </div>
      )}
    </div>
  );
}
