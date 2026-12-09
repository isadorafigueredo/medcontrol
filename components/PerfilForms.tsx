'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';
import { AlertTriangle, CheckCircle2, Eye, EyeOff, KeyRound, Trash2, UserRound } from 'lucide-react';
import { excluirConta, salvarNome, trocarSenha } from '@/app/(app)/perfil/actions';
import { BotaoEnviar } from './BotaoEnviar';
import type { FormState } from '@/types';

function Mensagem({ estado }: { estado: FormState }) {
  if (estado?.erro)
    return (
      <p role="alert" className="flex items-center gap-2 rounded-md bg-status-vermelho-fundo px-4 py-3 font-semibold text-status-vermelho-texto">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden /> {estado.erro}
      </p>
    );
  if (estado?.ok)
    return (
      <p role="status" className="flex items-center gap-2 rounded-md bg-status-verde-fundo px-4 py-3 font-semibold text-status-verde-texto">
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> {estado.ok}
      </p>
    );
  return null;
}

function Titulo({ icone: Icone, titulo, texto }: { icone: typeof UserRound; titulo: string; texto: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-surface-high pb-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-dark">
        <Icone className="h-5 w-5" aria-hidden />
      </div>
      <div>
        <h2 className="text-xl font-semibold">{titulo}</h2>
        <p className="text-sm text-on-surface-variant">{texto}</p>
      </div>
    </div>
  );
}

export function NomeForm({ nome }: { nome: string }) {
  const [estado, acao] = useFormState(salvarNome, undefined);
  return (
    <form action={acao} className="cartao space-y-5 p-5 sm:p-7">
      <Titulo icone={UserRound} titulo="Seus dados" texto="Esse nome aparece para quem acompanha você." />
      <div>
        <label htmlFor="nome" className="rotulo">Nome</label>
        <input id="nome" name="nome" defaultValue={nome} required maxLength={80} autoComplete="name" className="campo" />
      </div>
      <Mensagem estado={estado} />
      <div className="flex justify-end">
        <BotaoEnviar pendente="Salvando...">Salvar nome</BotaoEnviar>
      </div>
    </form>
  );
}

export function SenhaForm() {
  const [estado, acao] = useFormState(trocarSenha, undefined);
  const [ver, setVer] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) ref.current?.reset();
  }, [estado]);

  return (
    <form ref={ref} action={acao} className="cartao space-y-5 p-5 sm:p-7">
      <Titulo icone={KeyRound} titulo="Trocar senha" texto="Escolha uma senha nova com pelo menos 6 caracteres." />
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="atual" className="rotulo">Senha atual</label>
          <input id="atual" name="atual" type={ver ? 'text' : 'password'} required autoComplete="current-password" className="campo" />
        </div>
        <div>
          <label htmlFor="senha" className="rotulo">Nova senha</label>
          <div className="relative">
            <input
              id="senha"
              name="senha"
              type={ver ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              className="campo pr-14"
            />
            <button
              type="button"
              onClick={() => setVer((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-on-surface-variant"
              aria-label={ver ? 'Esconder senha' : 'Mostrar senha'}
            >
              {ver ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="confirmar" className="rotulo">Repita a nova senha</label>
          <input id="confirmar" name="confirmar" type={ver ? 'text' : 'password'} required minLength={6} autoComplete="new-password" className="campo" />
        </div>
      </div>
      <Mensagem estado={estado} />
      <div className="flex justify-end">
        <BotaoEnviar pendente="Trocando...">Trocar senha</BotaoEnviar>
      </div>
    </form>
  );
}

export function ExcluirContaForm() {
  const [estado, acao] = useFormState(excluirConta, undefined);
  const [aberto, setAberto] = useState(false);

  return (
    <section className="cartao border-status-vermelho/30 p-5 sm:p-7">
      <div className="flex items-center gap-3 border-b border-surface-high pb-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-status-vermelho-fundo text-status-vermelho-texto">
          <Trash2 className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Excluir minha conta</h2>
          <p className="text-sm text-on-surface-variant">Apaga para sempre sua conta, seus medicamentos, o histórico e os lembretes.</p>
        </div>
      </div>

      {!aberto ? (
        <div className="mt-5 flex justify-end">
          <button type="button" onClick={() => setAberto(true)} className="btn border border-status-vermelho text-status-vermelho-texto hover:bg-status-vermelho-fundo">
            <Trash2 className="h-5 w-5" aria-hidden /> Quero excluir minha conta
          </button>
        </div>
      ) : (
        <form action={acao} className="mt-5 space-y-4">
          <p className="rounded-md bg-status-vermelho-fundo px-4 py-3 text-base text-status-vermelho-texto">
            Essa ação <strong>não pode ser desfeita</strong>. Quem acompanha você deixará de ver seus medicamentos.
          </p>
          <div>
            <label htmlFor="confirmacao" className="rotulo">Para confirmar, digite EXCLUIR</label>
            <input id="confirmacao" name="confirmacao" required autoComplete="off" autoCapitalize="characters" className="campo" />
          </div>
          <div>
            <label htmlFor="senha-exclusao" className="rotulo">Sua senha</label>
            <input id="senha-exclusao" name="senha" type="password" required autoComplete="current-password" className="campo" />
          </div>
          <Mensagem estado={estado} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setAberto(false)} className="btn-neutro">Cancelar</button>
            <BotaoEnviar className="btn-perigo" pendente="Excluindo...">Excluir minha conta</BotaoEnviar>
          </div>
        </form>
      )}
    </section>
  );
}
