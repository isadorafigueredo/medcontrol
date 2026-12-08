// Avatares ilustrados do MedControl, nas cores do site. Cada pessoa escolhe um no Perfil.
import type { ReactElement } from 'react';

type Arte = { id: string; nome: string; fundo: string; desenho: ReactElement };

export const AVATARES: Arte[] = [
  {
    id: 'folha',
    nome: 'Folha',
    fundo: '#557a2b',
    desenho: (
      <g>
        <path d="M18 46C18 28 30 16 48 16c0 18-12 30-30 30z" fill="#f6f1e7" />
        <path d="M18 46 40 24" stroke="#557a2b" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M28 36h7M33 31h6" stroke="#557a2b" strokeWidth="2" strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'flor',
    nome: 'Flor',
    fundo: '#f3e6d4',
    desenho: (
      <g>
        {[0, 60, 120, 180, 240, 300].map((r) => (
          <ellipse key={r} cx="32" cy="20" rx="7" ry="10" fill="#d39b12" transform={`rotate(${r} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="7.5" fill="#8a5a2b" />
        <circle cx="30" cy="30" r="2" fill="#f3e6d4" opacity="0.6" />
      </g>
    ),
  },
  {
    id: 'sol',
    nome: 'Sol',
    fundo: '#fdf1cf',
    desenho: (
      <g>
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="30.5" y="8" width="3" height="9" rx="1.5" fill="#d39b12" transform={`rotate(${i * 30} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="11" fill="#d39b12" />
        <path d="M27 34c2.5 3 7.5 3 10 0" stroke="#7a5208" strokeWidth="2" strokeLinecap="round" fill="none" />
        <circle cx="28" cy="29" r="1.5" fill="#7a5208" />
        <circle cx="36" cy="29" r="1.5" fill="#7a5208" />
      </g>
    ),
  },
  {
    id: 'lua',
    nome: 'Lua',
    fundo: '#2b3f14',
    desenho: (
      <g>
        <path d="M38 14a18 18 0 1 0 12 30A15 15 0 0 1 38 14z" fill="#f6f1e7" />
        <circle cx="46" cy="18" r="1.8" fill="#cfe0a8" />
        <circle cx="52" cy="28" r="1.2" fill="#cfe0a8" />
        <circle cx="16" cy="16" r="1.4" fill="#cfe0a8" />
        <circle cx="30" cy="36" r="2.2" fill="#e6dccb" />
        <circle cx="25" cy="27" r="1.4" fill="#e6dccb" />
      </g>
    ),
  },
  {
    id: 'capsula',
    nome: 'Cápsula',
    fundo: '#edf3e0',
    desenho: (
      <g transform="rotate(-40 32 32)">
        <rect x="14" y="23" width="36" height="18" rx="9" fill="#f6f1e7" stroke="#3e5a1e" strokeWidth="2" />
        <path d="M32 23h9a9 9 0 0 1 0 18h-9z" fill="#557a2b" stroke="#3e5a1e" strokeWidth="2" />
        <rect x="18" y="27" width="8" height="3" rx="1.5" fill="#fff" />
      </g>
    ),
  },
  {
    id: 'coracao',
    nome: 'Coração',
    fundo: '#fbe3dd',
    desenho: (
      <g>
        <path
          d="M32 47C21 40 14 33.5 14 26.5 14 21.5 18 18 22.5 18c4 0 7.5 2.5 9.5 6 2-3.5 5.5-6 9.5-6 4.5 0 8.5 3.5 8.5 8.5 0 7-7 13.5-18 20.5z"
          fill="#c63b2b"
        />
        <path d="M19 31h7l3-5 4 9 3-4h9" stroke="#fbe3dd" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    ),
  },
  {
    id: 'passaro',
    nome: 'Passarinho',
    fundo: '#cfe0a8',
    desenho: (
      <g>
        <ellipse cx="30" cy="36" rx="14" ry="11" fill="#3e5a1e" />
        <circle cx="40" cy="25" r="8" fill="#3e5a1e" />
        <path d="M47 24l7 2-7 3z" fill="#d39b12" />
        <circle cx="42" cy="23" r="1.6" fill="#f6f1e7" />
        <path d="M20 33c4-4 12-4 15 2-6 2-11 1-15-2z" fill="#557a2b" />
        <path d="M16 38l-6 4 8 0z" fill="#3e5a1e" />
        <path d="M28 47v4M33 47v4" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'gato',
    nome: 'Gatinho',
    fundo: '#e6dccb',
    desenho: (
      <g>
        <path d="M19 28l2-16 10 8zM45 28l-2-16-10 8z" fill="#4f5745" />
        <path d="M22.5 22l.8-6.5 4.2 3.4zM41.5 22l-.8-6.5-4.2 3.4z" fill="#d9a5a0" />
        <circle cx="32" cy="34" r="15" fill="#4f5745" />
        <circle cx="26" cy="31" r="2.5" fill="#cfe0a8" />
        <circle cx="38" cy="31" r="2.5" fill="#cfe0a8" />
        <path d="M30 37h4l-2 2.5z" fill="#fbe3dd" />
        <path d="M18 37h7M18 41l7-2M46 37h-7M46 41l-7-2" stroke="#e6dccb" strokeWidth="1.3" strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'cachorro',
    nome: 'Cachorrinho',
    fundo: '#cfe0a8',
    desenho: (
      <g>
        <ellipse cx="18.5" cy="30" rx="6" ry="12" fill="#6b4420" transform="rotate(18 18.5 30)" />
        <ellipse cx="45.5" cy="30" rx="6" ry="12" fill="#6b4420" transform="rotate(-18 45.5 30)" />
        <circle cx="32" cy="33" r="14" fill="#c08a52" />
        <ellipse cx="38" cy="28" rx="5" ry="4.5" fill="#a26f3c" />
        <circle cx="26.5" cy="29" r="2.2" fill="#2b3f14" />
        <circle cx="37.5" cy="29" r="2.2" fill="#2b3f14" />
        <circle cx="27.2" cy="28.3" r="0.7" fill="#fff" />
        <circle cx="38.2" cy="28.3" r="0.7" fill="#fff" />
        <ellipse cx="32" cy="38.5" rx="8" ry="6" fill="#f3e6d4" />
        <ellipse cx="32" cy="35.8" rx="3.2" ry="2.3" fill="#2b3f14" />
        <path d="M32 38v2.2M28.8 40.5c1.6 1.6 4.8 1.6 6.4 0" stroke="#2b3f14" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <path d="M30.6 41.5h2.8v2.2a1.4 1.4 0 0 1-2.8 0z" fill="#c63b2b" />
      </g>
    ),
  },
  {
    id: 'borboleta',
    nome: 'Borboleta',
    fundo: '#f3e6d4',
    desenho: (
      <g>
        <path d="M31 30C25 16 10 16 12 28c1 6 8 8 19 4z" fill="#8a5a2b" />
        <path d="M33 30c6-14 21-14 19-2-1 6-8 8-19 4z" fill="#8a5a2b" />
        <path d="M31 34c-10 0-15 6-12 11 3 4 9 1 12-7z" fill="#d39b12" />
        <path d="M33 34c10 0 15 6 12 11-3 4-9 1-12-7z" fill="#d39b12" />
        <rect x="30.5" y="22" width="3" height="24" rx="1.5" fill="#2b3f14" />
        <path d="M31 22l-4-6M33 22l4-6" stroke="#2b3f14" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'montanha',
    nome: 'Montanhas',
    fundo: '#edf3e0',
    desenho: (
      <g>
        <circle cx="44" cy="20" r="6" fill="#d39b12" />
        <path d="M6 50l18-26 14 18 6-8 14 16z" fill="#557a2b" />
        <path d="M24 24l5 7-3-1-2 3-2-3-3 1z" fill="#f6f1e7" />
        <path d="M6 50l14-12 10 12z" fill="#3e5a1e" />
      </g>
    ),
  },
  {
    id: 'cacto',
    nome: 'Cacto',
    fundo: '#fdf1cf',
    desenho: (
      <g>
        <rect x="27" y="14" width="10" height="30" rx="5" fill="#557a2b" />
        <path d="M27 32h-5a4 4 0 0 1-4-4v-6" stroke="#557a2b" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M37 28h5a4 4 0 0 0 4-4v-4" stroke="#557a2b" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="32" cy="13" r="3" fill="#c63b2b" />
        <path d="M21 42h22l-3 10H24z" fill="#8a5a2b" />
        <rect x="19" y="40" width="26" height="4" rx="2" fill="#6b4420" />
      </g>
    ),
  },
  {
    id: 'onda',
    nome: 'Mar',
    fundo: '#cfe0a8',
    desenho: (
      <g>
        <circle cx="22" cy="19" r="5" fill="#f6f1e7" />
        <path d="M.3 36C7 29 14 29 21 34s13 5 20 0 14-5 22.7 2A32 32 0 0 1 .3 36z" fill="#557a2b" />
        <path d="M2.4 44C9 38 15 38 21 43s13 5 20 0 13-5 20.6 1A32 32 0 0 1 2.4 44z" fill="#3e5a1e" />
      </g>
    ),
  },
];

const POR_ID = new Map(AVATARES.map((a) => [a.id, a]));

export function arteDoAvatar(id: string | null | undefined) {
  return id ? POR_ID.get(id) : undefined;
}

export function DesenhoAvatar({ id, className = '' }: { id: string; className?: string }) {
  const arte = POR_ID.get(id);
  if (!arte) return null;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden focusable="false">
      <circle cx="32" cy="32" r="32" fill={arte.fundo} />
      {arte.desenho}
    </svg>
  );
}
