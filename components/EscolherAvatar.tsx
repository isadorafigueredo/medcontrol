'use client';

import { useState, useTransition } from 'react';
import { AlertTriangle, Check, Smile } from 'lucide-react';
import { salvarAvatar } from '@/app/(app)/perfil/actions';
import { AVATARES, DesenhoAvatar } from './Avatares';

export function EscolherAvatar({ nome, atual }: { nome: string; atual: string | null }) {
  const [escolhido, setEscolhido] = useState(atual);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  function escolher(id: string | null) {
    if (id === escolhido) return;
    const anterior = escolhido;
    setEscolhido(id);
    setErro(null);
    iniciar(async () => {
      const r = await salvarAvatar(id);
      if (r?.erro) {
        setErro(r.erro);
        setEscolhido(anterior);
      }
    });
  }

  const opcao = (selecionado: boolean) =>
    `relative flex flex-col items-center gap-2 rounded-lg p-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
      selecionado ? 'bg-primary-soft text-primary-darker' : 'text-on-surface-variant hover:bg-surface-low'
    }`;
  const marca = (
    <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary-dark text-white ring-2 ring-white">
      <Check className="h-4 w-4" aria-hidden />
    </span>
  );

  return (
    <section id="avatar" className="cartao scroll-mt-24 p-5 sm:p-7">
      <div className="flex items-center gap-3 border-b border-surface-high pb-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-dark">
          <Smile className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Seu avatar</h2>
          <p className="text-sm text-on-surface-variant">
            {salvando ? 'Salvando...' : 'Toque em uma arte para usar no seu perfil.'}
          </p>
        </div>
      </div>

      <div role="radiogroup" aria-label="Escolha seu avatar" className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
        <button type="button" role="radio" aria-checked={escolhido === null} onClick={() => escolher(null)} className={opcao(escolhido === null)}>
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-container text-2xl font-bold uppercase text-primary-dark sm:h-[72px] sm:w-[72px]">
            {nome.trim().slice(0, 1) || '?'}
          </span>
          Inicial
          {escolhido === null && marca}
        </button>
        {AVATARES.map((a) => (
          <button key={a.id} type="button" role="radio" aria-checked={escolhido === a.id} onClick={() => escolher(a.id)} className={opcao(escolhido === a.id)}>
            <DesenhoAvatar id={a.id} className="h-16 w-16 rounded-full shadow-raised sm:h-[72px] sm:w-[72px]" />
            {a.nome}
            {escolhido === a.id && marca}
          </button>
        ))}
      </div>

      {erro && (
        <p role="alert" className="mt-4 flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 font-semibold text-status-vermelho-texto">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden /> {erro}
        </p>
      )}
    </section>
  );
}
