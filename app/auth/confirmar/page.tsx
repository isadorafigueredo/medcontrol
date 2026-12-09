import { MailCheck } from 'lucide-react';
import { confirmarEmail } from './actions';
import { BotaoEnviar } from '@/components/BotaoEnviar';
import { TelaEntrada } from '@/components/TelaEntrada';

// Confirma só com o clique: leitores de e-mail que abrem links sozinhos não gastam o token.
const TEXTOS: Record<string, { titulo: string; botao: string }> = {
  invite: { titulo: 'Aceitar convite', botao: 'Continuar e criar minha senha' },
  recovery: { titulo: 'Criar nova senha', botao: 'Continuar' },
};

export default function ConfirmarPage({ searchParams }: { searchParams: { token_hash?: string; type?: string } }) {
  const texto = TEXTOS[searchParams.type ?? ''] ?? { titulo: 'Confirmar e-mail', botao: 'Confirmar meu e-mail' };
  return (
    <TelaEntrada>
      <div className="cartao p-6 sm:p-9">
        <h2 className="flex items-center gap-3 text-3xl font-bold text-primary-darker">
          <MailCheck className="h-8 w-8" aria-hidden /> {texto.titulo}
        </h2>
        <p className="mt-2 text-base text-on-surface-variant">
          Clique no botão para continuar. Se houver outra conta aberta neste aparelho, ela será desconectada.
        </p>
        <form action={confirmarEmail} className="mt-6">
          <input type="hidden" name="token_hash" value={searchParams.token_hash ?? ''} />
          <input type="hidden" name="type" value={searchParams.type ?? ''} />
          <BotaoEnviar className="btn-primario w-full min-h-[54px] text-lg" pendente="Confirmando...">
            {texto.botao}
          </BotaoEnviar>
        </form>
      </div>
    </TelaEntrada>
  );
}
