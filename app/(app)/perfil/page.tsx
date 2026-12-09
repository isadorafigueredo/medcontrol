import { CalendarDays, LogOut, Mail, Pencil, ShieldCheck } from 'lucide-react';
import { getSessao } from '@/lib/auth';
import { sair } from '@/app/login/actions';
import { Frasco } from '@/components/Frasco';
import { ExcluirContaForm, NomeForm, SenhaForm } from '@/components/PerfilForms';
import Link from 'next/link';
import { EscolherAvatar } from '@/components/EscolherAvatar';
import { Avatar } from '@/components/Avatar';
import { dataBR } from '@/lib/format';

export default async function PerfilPage() {
  const { supabase, user, profile } = await getSessao();
  const [{ count: emUso }, { count: seguidores }, { count: acompanho }] = await Promise.all([
    supabase.from('medicamentos').select('id', { count: 'exact', head: true }).eq('dono_id', user.id).eq('ativo', true),
    supabase.from('acessos').select('visualizador_id', { count: 'exact', head: true }).eq('dono_id', user.id).eq('aceito', true),
    supabase.from('acessos').select('dono_id', { count: 'exact', head: true }).eq('visualizador_id', user.id).eq('aceito', true),
  ]);
  const nome = profile?.nome ?? user.email ?? '';
  const desde = (profile?.criado_em ?? user.created_at).slice(0, 10);

  const numeros = [
    { valor: emUso ?? 0, rotulo: 'Medicamentos em uso' },
    { valor: seguidores ?? 0, rotulo: 'Acompanham você' },
    { valor: acompanho ?? 0, rotulo: 'Você acompanha' },
  ];

  return (
    <>
      <header className="relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#3e5a1e_0%,#557a2b_60%,#6f9440_100%)] p-6 text-white shadow-floating sm:p-9">
        <Frasco tom="claro" className="absolute -right-8 -top-10 -z-10 w-32 -rotate-[140deg] opacity-40 sm:w-40" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <a href="#avatar" className="group relative shrink-0 self-start rounded-full" aria-label="Trocar avatar">
            <Avatar nome={nome} avatar={profile?.avatar} className="h-24 w-24 text-4xl ring-4 ring-white/30" corInicial="bg-white text-primary-darker" />
            <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-primary-darker ring-4 ring-primary-dark group-hover:bg-white">
              <Pencil className="h-4 w-4" aria-hidden />
            </span>
          </a>
          <div className="min-w-0">
            <p className="text-base font-medium text-primary-light">Meu perfil</p>
            <h1 className="truncate text-3xl font-bold leading-tight sm:text-4xl">{nome}</h1>
            <p className="mt-2 flex items-center gap-2 text-base text-white/85">
              <Mail className="h-4 w-4 shrink-0" aria-hidden /> <span className="truncate">{user.email}</span>
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-white/70">
              <CalendarDays className="h-4 w-4 shrink-0" aria-hidden /> Conta criada em {dataBR(desde)}
            </p>
          </div>
        </div>

        <dl className="mt-7 flex flex-wrap gap-6 sm:gap-10">
          {numeros.map((n) => (
            <div key={n.rotulo} className="selo">
              <dd className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl font-bold text-primary-darker ring-4 ring-white/25">
                {n.valor}
              </dd>
              <dt className="text-sm font-semibold text-white/90">{n.rotulo}</dt>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-6 space-y-5">
        <EscolherAvatar nome={nome} atual={profile?.avatar ?? null} />
        <NomeForm nome={profile?.nome ?? ''} />
        <SenhaForm />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/privacidade" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-primary-dark underline-offset-2 hover:underline">
          <ShieldCheck className="h-5 w-5" aria-hidden /> Política de Privacidade
        </Link>
        <form action={sair}>
          <button type="submit" className="btn-secundario w-full sm:w-auto">
            <LogOut className="h-5 w-5" aria-hidden /> Sair da conta
          </button>
        </form>
      </div>

      <div className="mt-10">
        <ExcluirContaForm />
      </div>
    </>
  );
}
