import { ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { exigirAdmin } from '@/lib/auth';
import { listarUsuarios, removerUsuario } from './actions';
import { NovoUsuarioForm } from '@/components/NovoUsuarioForm';
import { BotaoConfirmar } from '@/components/BotaoConfirmar';

export default async function UsuariosPage() {
  await exigirAdmin();
  const { usuarios, erro } = await listarUsuarios();

  return (
    <>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Pessoas com acesso</h1>
          <p className="mt-1 text-base text-on-surface-variant">
            Familiares veem seus medicamentos e recebem os lembretes por e-mail, mas não conseguem alterar nada.
          </p>
        </div>
        <a href="#nova-pessoa" className="btn-primario">
          <UserPlus className="h-5 w-5" aria-hidden /> Adicionar pessoa
        </a>
      </header>

      <section className="cartao mt-6 p-5 sm:p-7">
        <div className="flex items-center gap-3 border-b border-surface-high pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-surface-high"><Users className="h-5 w-5" aria-hidden /></div>
          <h2 className="text-xl font-semibold">Usuários</h2>
        </div>

        {erro ? (
          <p className="mt-4 font-semibold text-status-vermelho-texto">{erro}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {usuarios.map((u) => (
              <li key={u.id} className="flex flex-col gap-3 rounded-md bg-surface-low p-4 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-base font-bold uppercase text-primary-dark">
                    {u.nome.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {u.nome} {u.voce && <span className="font-normal text-on-surface-variant">(você)</span>}
                    </p>
                    <p className="truncate text-sm text-on-surface-variant">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
                      u.papel === 'admin' ? 'bg-primary text-white' : 'bg-surface-highest text-on-surface'
                    }`}
                  >
                    {u.papel === 'admin' && <ShieldCheck className="h-4 w-4" aria-hidden />}
                    {u.papel === 'admin' ? 'Administrador' : 'Familiar (só visualiza)'}
                  </span>
                  {!u.voce && (
                    <form action={removerUsuario}>
                      <input type="hidden" name="id" value={u.id} />
                      <BotaoConfirmar
                        mensagem={`Remover o acesso de ${u.nome}? A pessoa não conseguirá mais entrar.`}
                        className="flex h-12 w-12 items-center justify-center rounded-md text-on-surface-variant hover:bg-status-vermelho-fundo hover:text-status-vermelho-texto"
                      >
                        <Trash2 className="h-5 w-5" aria-label={`Remover ${u.nome}`} />
                      </BotaoConfirmar>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <NovoUsuarioForm />
    </>
  );
}
