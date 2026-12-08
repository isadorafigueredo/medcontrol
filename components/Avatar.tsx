import { DesenhoAvatar, arteDoAvatar } from './Avatares';

// Avatar redondo: a arte escolhida pela pessoa ou, sem escolha, a inicial do nome.
export function Avatar({
  nome,
  avatar,
  className = 'h-11 w-11 text-base',
  corInicial = 'bg-primary-soft text-primary-dark',
}: {
  nome: string;
  avatar?: string | null;
  className?: string;
  corInicial?: string;
}) {
  if (arteDoAvatar(avatar)) {
    return <DesenhoAvatar id={avatar!} className={`shrink-0 rounded-full ${className}`} />;
  }
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full font-bold uppercase ${corInicial} ${className}`} aria-hidden>
      {nome.trim().slice(0, 1) || '?'}
    </span>
  );
}
