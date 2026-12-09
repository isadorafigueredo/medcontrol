import { MailCheck } from 'lucide-react';
import { confirmarEmail } from './actions';
import { BotaoEnviar } from '@/components/BotaoEnviar';
import { TelaEntrada } from '@/components/TelaEntrada';

// Confirma só com o clique: leitores de e-mail que abrem links sozinhos não gastam o token.
export default function ConfirmarPage({ searchParams }: { searchParams: { token_hash?: string; type?: string } }) {
  return (
    <TelaEntrada>
      <div className="cartao p-6 sm:p-9">
        <h2 className="flex items-center gap-3 text-3xl font-bold text-primary-darker">
          <MailCheck className="h-8 w-8" aria-hidden /> Confirmar e-mail
        </h2>
        <p className="mt-2 text-base text-on-surface-variant">
          Clique no botão para ativar sua conta. Se houver outra conta aberta neste aparelho, ela será desconectada.
        </p>
        <form action={confirmarEmail} className="mt-6">
          <input type="hidden" name="token_hash" value={searchParams.token_hash ?? ''} />
          <input type="hidden" name="type" value={searchParams.type ?? ''} />
          <BotaoEnviar className="btn-primario w-full min-h-[54px] text-lg" pendente="Confirmando...">
            Confirmar meu e-mail
          </BotaoEnviar>
        </form>
      </div>
    </TelaEntrada>
  );
}
