// Frasco de remédio ilustrado (SVG), usado como decoração nas telas de entrada e no painel.
export function Frasco({ className = '', tom = 'oliva' }: { className?: string; tom?: 'oliva' | 'claro' }) {
  const corpo = tom === 'oliva' ? ['#7a9c45', '#5b7d2c', '#4a6a22'] : ['#a9c27a', '#8eab5c', '#7a9a48'];
  const tampa = tom === 'oliva' ? ['#4f7024', '#3a5519'] : ['#7f9f4c', '#678836'];
  const id = `f-${tom}`;
  return (
    <svg viewBox="0 0 120 170" className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}-corpo`} x1="0" x2="1">
          <stop offset="0" stopColor={corpo[2]} />
          <stop offset="0.35" stopColor={corpo[0]} />
          <stop offset="1" stopColor={corpo[1]} />
        </linearGradient>
        <linearGradient id={`${id}-tampa`} x1="0" x2="1">
          <stop offset="0" stopColor={tampa[1]} />
          <stop offset="0.4" stopColor={tampa[0]} />
          <stop offset="1" stopColor={tampa[1]} />
        </linearGradient>
      </defs>
      {/* corpo */}
      <rect x="8" y="52" width="104" height="114" rx="22" fill={`url(#${id}-corpo)`} />
      {/* ombro e gargalo */}
      <rect x="20" y="40" width="80" height="20" rx="8" fill={corpo[1]} />
      {/* tampa com ranhuras */}
      <rect x="16" y="4" width="88" height="40" rx="8" fill={`url(#${id}-tampa)`} />
      {Array.from({ length: 21 }).map((_, i) => (
        <rect key={i} x={20 + i * 4} y="8" width="1.6" height="32" rx="0.8" fill="#000" opacity="0.14" />
      ))}
      {/* brilho */}
      <rect x="22" y="64" width="10" height="88" rx="5" fill="#fff" opacity="0.16" />
    </svg>
  );
}
