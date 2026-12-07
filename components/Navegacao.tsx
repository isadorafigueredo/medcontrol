'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BellRing, Plus, LogOut, Users } from 'lucide-react';
import { Logo } from './Logo';
import { sair } from '@/app/login/actions';

const itens = [
  { href: '/', rotulo: 'Painel', icone: LayoutDashboard, admin: false },
  { href: '/lembretes', rotulo: 'Lembretes', icone: BellRing, admin: true },
  { href: '/usuarios', rotulo: 'Pessoas', icone: Users, admin: true },
];

function ativo(pathname: string, href: string) {
  return href === '/' ? pathname === '/' || pathname.startsWith('/medicamentos') : pathname.startsWith(href);
}

export function Navegacao({ isAdmin, nome }: { isAdmin: boolean; nome: string }) {
  const pathname = usePathname();
  const visiveis = itens.filter((i) => !i.admin || isAdmin);

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-surface-high bg-surface-low p-5 lg:flex">
        <Logo />
        <nav className="mt-10 space-y-2" aria-label="Principal">
          {visiveis.map(({ href, rotulo, icone: Icone }) => (
            <Link
              key={href}
              href={href}
              className={`flex min-h-[48px] items-center gap-3 rounded-md px-4 text-base font-semibold transition-colors ${
                ativo(pathname, href) ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-surface-high'
              }`}
            >
              <Icone className="h-5 w-5" aria-hidden />
              {rotulo}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3 border-t border-surface-high pt-5">
          {isAdmin && (
            <Link href="/medicamentos/novo" className="btn-primario w-full whitespace-nowrap px-3">
              <Plus className="h-5 w-5" aria-hidden /> Novo medicamento
            </Link>
          )}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{nome}</p>
              <p className="text-sm text-on-surface-variant">{isAdmin ? 'Administrador' : 'Familiar (somente leitura)'}</p>
            </div>
            <form action={sair}>
              <button type="submit" className="flex h-11 w-11 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-high" aria-label="Sair">
                <LogOut className="h-5 w-5" aria-hidden />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile: topo */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-surface-high bg-surface-low/95 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <form action={sair}>
          <button type="submit" className="flex min-h-[44px] items-center gap-2 rounded-md px-3 text-sm font-semibold text-on-surface-variant hover:bg-surface-high">
            <LogOut className="h-5 w-5" aria-hidden /> Sair
          </button>
        </form>
      </header>

      {/* Mobile: barra inferior */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-surface-high bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Principal">
        {visiveis.map(({ href, rotulo, icone: Icone }) => (
          <Link
            key={href}
            href={href}
            className={`flex min-h-[64px] flex-1 flex-col items-center justify-center gap-1 text-sm font-semibold ${
              ativo(pathname, href) ? 'text-primary-dark' : 'text-on-surface-variant'
            }`}
          >
            <Icone className="h-6 w-6" aria-hidden />
            {rotulo}
          </Link>
        ))}
        {isAdmin && (
          <Link href="/medicamentos/novo" className="flex min-h-[64px] flex-1 flex-col items-center justify-center gap-1 text-sm font-semibold text-on-surface-variant">
            <Plus className="h-6 w-6" aria-hidden />
            Novo
          </Link>
        )}
      </nav>
    </>
  );
}
