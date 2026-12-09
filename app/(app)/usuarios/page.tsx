import { Check, Eye, Plus, Trash2, Users } from 'lucide-react';
import { listarPessoas, removerPessoa, deixarDeAcompanhar, aceitarConvite, type Pessoa } from './actions';
import { NovoUsuarioForm } from '@/components/NovoUsuarioForm';
import { Avatar } from '@/components/Avatar';
import { BotaoConfirmar } from '@/components/BotaoConfirmar';
import { BotaoEnviar } from '@/components/BotaoEnviar';

function ListaPessoas({
  pessoas,
  vazio,
  acao,
  mensagem,
  rotulo,
  aceitar,
  pendenteTexto,
}: {
  pessoas: Pessoa[];
  vazio: string;
  acao: (formData: FormData) => Promise<void>;
  mensagem: (p: Pessoa) => string;
  rotulo: (p: Pessoa) => string;
  aceitar?: (formData: FormData) => Promise<void>;
  pendenteTexto: string;
}) {
  if (pessoas.length === 0) return <p className="mt-4 text-base text-on-surface-variant">{vazio}</p>;
  return (
    <ul className="mt-4 space-y-3">
      {pessoas.map((p) => (
        <li key={p.id} className="flex items-center gap-4 rounded-md bg-surface-low p-4">
          <Avatar nome={p.nome || p.email} avatar={p.avatar} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{p.nome || p.email}</p>
            <p className="truncate text-sm text-on-surface-variant">{p.email}</p>
            {p.pendente && (
              <span className="mt-1 inline-block rounded-full bg-status-amarelo-fundo px-2 py-0.5 text-xs font-semibold text-status-amarelo-texto">
                {pendenteTexto}
              </span>
            )}
          </div>
          {p.pendente && aceitar && (
            <form action={aceitar}>
              <input type="hidden" name="id" value={p.id} />
              <BotaoEnviar className="btn-primario" pendente="Aceitando...">
                <Check className="h-5 w-5" aria-hidden /> Aceitar
              </BotaoEnviar>
            </form>
          )}
          <form action={acao}>
            <input type="hidden" name="id" value={p.id} />
            <BotaoConfirmar
              mensagem={mensagem(p)}
              className="flex h-12 w-12 items-center justify-center rounded-md text-on-surface-variant hover:bg-status-vermelho-fundo hover:text-status-vermelho-texto"
            >
              <Trash2 className="h-5 w-5" aria-label={rotulo(p)} />
            </BotaoConfirmar>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default async function PessoasPage() {
  const { seguidores, acompanho, erro } = await listarPessoas();

  return (
    <>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <div>
          <h1 className="text-3xl font-bold text-primary-darker sm:text-4xl">Pessoas</h1>
          <p className="mt-1 text-base text-on-surface-variant">Quem acompanha você vê seus medicamentos e recebe os lembretes.</p>
        </div>
        <a href="#nova-pessoa" className="btn-primario shrink-0 self-start whitespace-nowrap sm:self-center">
          <Plus className="h-5 w-5" aria-hidden /> Adicionar pessoa
        </a>
      </header>

      {erro && <p className="mt-6 font-semibold text-status-vermelho-texto">{erro}</p>}

      <section className="cartao mt-6 p-5 sm:p-7">
        <div className="flex items-center gap-3 border-b border-surface-high pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary-dark"><Users className="h-5 w-5" aria-hidden /></div>
          <div>
            <h2 className="text-xl font-semibold">Quem acompanha você</h2>
            <p className="text-sm text-on-surface-variant">Essas pessoas só visualizam: não conseguem alterar nada.</p>
          </div>
        </div>
        <ListaPessoas
          pessoas={seguidores}
          vazio="Ninguém acompanha seus medicamentos ainda. Adicione alguém abaixo."
          acao={removerPessoa}
          mensagem={(p) => `Tirar o acesso de ${p.nome || p.email}? A pessoa deixa de ver seus medicamentos.`}
          rotulo={(p) => `Tirar acesso de ${p.nome || p.email}`}
          pendenteTexto="Aguardando aceite"
        />
      </section>

      {acompanho.length > 0 && (
        <section className="cartao mt-5 p-5 sm:p-7">
          <div className="flex items-center gap-3 border-b border-surface-high pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary-dark"><Eye className="h-5 w-5" aria-hidden /></div>
            <h2 className="text-xl font-semibold">Você acompanha</h2>
          </div>
          <ListaPessoas
            pessoas={acompanho}
            vazio=""
            acao={deixarDeAcompanhar}
            mensagem={(p) =>
              p.pendente
                ? `Recusar o convite de ${p.nome || p.email}?`
                : `Deixar de acompanhar ${p.nome || p.email}? Você para de ver os medicamentos e de receber os lembretes.`
            }
            rotulo={(p) => (p.pendente ? `Recusar convite de ${p.nome || p.email}` : `Deixar de acompanhar ${p.nome || p.email}`)}
            aceitar={aceitarConvite}
            pendenteTexto="Convidou você para acompanhar"
          />
        </section>
      )}

      <NovoUsuarioForm />
    </>
  );
}
