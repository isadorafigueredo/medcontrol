'use client';

import { useFormStatus } from 'react-dom';

/** Botão de envio que pede confirmação antes (ex.: excluir). */
export function BotaoConfirmar({
  children,
  mensagem,
  className,
}: {
  children: React.ReactNode;
  mensagem: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (!confirm(mensagem)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
