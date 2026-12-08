export function LogoMarca({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden focusable="false">
      <circle cx="24" cy="24" r="24" fill="#3e5a1e" />
      <g transform="rotate(-40 24 24)">
        <rect x="11" y="17" width="26" height="14" rx="7" fill="#f6f1e7" />
        <path d="M24 17h6a7 7 0 0 1 0 14h-6z" fill="#9dbb63" />
      </g>
      <circle cx="35.5" cy="12.5" r="3" fill="#cfe0a8" />
    </svg>
  );
}

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMarca />
      <div>
        <p className={`text-xl font-bold leading-tight tracking-tight ${claro ? 'text-white' : 'text-primary-darker'}`}>
          Med<span className={claro ? 'text-primary-light' : 'text-primary'}>Control</span>
        </p>
        <p className={`text-sm leading-tight ${claro ? 'text-white/70' : 'text-on-surface-variant'}`}>Cuidado pessoal</p>
      </div>
    </div>
  );
}
