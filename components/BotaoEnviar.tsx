'use client';

import { useFormStatus } from 'react-dom';

export function BotaoEnviar({
  children,
  pendente,
  className = 'btn-primario',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendente?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className} {...rest}>
      {pending && pendente ? pendente : children}
    </button>
  );
}
