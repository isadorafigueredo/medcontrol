import { BellRing, CalendarCheck, HeartPulse } from 'lucide-react';
import { Frasco } from './Frasco';
import { Logo } from './Logo';

const VANTAGENS = [
  { icone: CalendarCheck, titulo: 'Estoque diário', texto: 'Desconta sozinho' },
  { icone: BellRing, titulo: 'Avisos', texto: 'Por e-mail' },
  { icone: HeartPulse, titulo: 'Família', texto: 'Acompanha junto' },
];

// Layout das telas de login e cadastro: arte à esquerda, formulário à direita.
export function TelaEntrada({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen grid-rows-[auto_1fr] lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1">
      <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#efe6d6_0%,#e2d3bb_55%,#cdb999_100%)] px-6 pb-8 pt-6 sm:px-10 sm:pb-12 sm:pt-8 lg:flex lg:flex-col lg:justify-center lg:px-16 lg:py-16">
        <Frasco className="absolute -left-12 -top-24 -z-10 hidden w-40 rotate-[150deg] opacity-90 lg:block lg:w-44" />
        <Frasco tom="claro" className="absolute -right-12 -top-10 -z-10 w-28 -rotate-[130deg] opacity-80 sm:w-36 lg:right-6 lg:top-6 lg:w-44 lg:opacity-100" />
        <Frasco className="absolute -bottom-16 -right-8 -z-10 hidden w-36 rotate-[35deg] sm:block sm:w-44 lg:w-56" />
        <Frasco tom="claro" className="absolute -bottom-20 left-10 -z-10 hidden w-40 -rotate-[25deg] lg:block" />

        <div className="mx-auto w-full max-w-lg lg:mx-0">
          <Logo />
          <h1 className="mt-8 text-[2.1rem] font-bold leading-[1.05] text-primary-darker sm:mt-10 sm:text-5xl lg:mt-16 lg:text-6xl">
            Seus remédios, <span className="destaque">sempre em dia.</span>
          </h1>
          <p className="mt-5 hidden max-w-md text-lg text-on-surface-variant sm:block">
            Saiba quantos comprimidos restam, quando cada medicamento acaba e receba um aviso antes de faltar.
          </p>
          <ul className="mt-8 hidden flex-wrap gap-6 sm:flex sm:gap-8">
            {VANTAGENS.map(({ icone: Icone, titulo, texto }) => (
              <li key={titulo} className="selo">
                <span className="selo-circulo">
                  <Icone className="h-7 w-7" aria-hidden />
                </span>
                <span className="mt-1 text-sm font-bold text-primary-darker">{titulo}</span>
                <span className="text-xs text-on-surface-variant">{texto}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex items-start justify-center px-4 py-6 sm:px-8 sm:py-10 lg:items-center lg:py-16">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
