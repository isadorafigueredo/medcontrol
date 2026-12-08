'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BellRing, Plus, LogOut, Users, UserRound } from 'lucide-react';
import { Logo } from './Logo';
import { Avatar } from './Avatar';
import { sair } from '@/app/login/actions';

const itens = [
  { href: '/', rotulo: 'Painel', icone: LayoutDashboard },
  { href: '/lembretes', rotulo: 'Lembretes', icone: BellRing },
  { href: '/usuarios', rotulo: 'Pessoas', icone: Users },
  { href: '/perfil', rotulo: 'Perfil', icone: UserRound },
];

function ativo(pathname: string, href: string) {
  return href === '/' ? pathname === '/' || pathname.startsWith('/medicamentos') : pathname.startsWith(href);
}

export function Navegacao({ nome, email, avatar }: { nome: string; email: string; avatar: string | null }) {
  const pathname = usePathname();
  const visiveis = itens;

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col bg-primary-darker p-6 text-white lg:flex">
        <Logo claro />
        <nav className="mt-10 space-y-2" aria-label="Principal">
          {visiveis.map(({ href, rotulo, icone: Icone }) => (
            <Link
              key={href}
              href={href}
              className={`flex min-h-[52px] items-center gap-3 rounded-full px-5 text-base font-semibold transition-colors ${
                ativo(pathname, href) ? 'bg-primary-light text-primary-darker' : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icone className="h-5 w-5" aria-hidden />
              {rotulo}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-4 border-t border-white/15 pt-5">
          <Link href="/medicamentos/novo" className="btn w-full whitespace-nowrap bg-white px-3 text-primary-darker hover:bg-primary-light">
            <Plus className="h-5 w-5" aria-hidden /> Novo medicamento
          </Link>
          <div className="flex items-center justify-between gap-2 px-1">
            <Link href="/perfil" className="flex min-w-0 items-center gap-3 rounded-full py-1 pl-1 pr-3 hover:bg-white/10" title="Meu perfil">
              <Avatar nome={nome} avatar={avatar} className="h-10 w-10 text-base" corInicial="bg-primary-light text-primary-darker" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-white">{nome}</span>
                <span className="block truncate text-sm text-white/60">{email}</span>
              </span>
            </Link>
            <form action={sair}>
              <button type="submit" className="flex h-11 w-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white" aria-label="Sair">
                <LogOut className="h-5 w-5" aria-hidden />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile: topo */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-primary-darker px-4 py-3 lg:hidden">
        <Logo claro />
        <Link href="/perfil" className="flex items-center rounded-full p-1 hover:bg-white/10" aria-label="Meu perfil">
          <Avatar nome={nome} avatar={avatar} className="h-10 w-10 text-base" corInicial="bg-primary-light text-primary-darker" />
        </Link>
      </header>

      {/* Mobile: barra inferior */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-[#ece4d4] bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Principal">
        {visiveis.map(({ href, rotulo, icone: Icone }) => (
          <Link
            key={href}
            href={href}
            className={`group flex min-h-[68px] flex-1 flex-col items-center justify-center gap-1 text-[13px] font-semibold ${
              ativo(pathname, href) ? 'text-primary-darker' : 'text-on-surface-variant'
            }`}
          >
            <span className={`flex h-8 w-14 items-center justify-center rounded-full ${ativo(pathname, href) ? 'bg-primary-light' : ''}`}>
              <Icone className="h-6 w-6" aria-hidden />
            </span>
            {rotulo}
          </Link>
        ))}
        <Link href="/medicamentos/novo" className="flex min-h-[68px] flex-1 flex-col items-center justify-center gap-1 text-[13px] font-semibold text-primary-darker">
          <span className="flex h-8 w-14 items-center justify-center rounded-full bg-primary-dark text-white">
            <Plus className="h-6 w-6" aria-hidden />
          </span>
          Novo
        </Link>
      </nav>
    </>
  );
}
