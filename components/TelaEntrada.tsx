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
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#efe6d6_0%,#e2d3bb_55%,#cdb999_100%)] px-6 pb-12 pt-8 sm:px-10 lg:flex lg:flex-col lg:justify-center lg:px-16 lg:py-16">
        <Frasco className="absolute -left-10 -top-6 -z-10 w-32 rotate-[150deg] opacity-90 sm:w-40 lg:-left-6 lg:w-48" />
        <Frasco tom="claro" className="absolute -right-10 top-10 -z-10 hidden w-36 -rotate-[130deg] sm:block lg:right-6 lg:top-6 lg:w-44" />
        <Frasco className="absolute -bottom-16 -right-8 -z-10 w-36 rotate-[35deg] sm:w-44 lg:w-56" />
        <Frasco tom="claro" className="absolute -bottom-20 left-10 -z-10 hidden w-40 -rotate-[25deg] lg:block" />

        <div className="mx-auto w-full max-w-lg lg:mx-0">
          <Logo />
          <h1 className="mt-10 text-4xl font-bold leading-[1.05] text-primary-darker sm:text-5xl lg:mt-16 lg:text-6xl">
            Seus remédios, <span className="destaque">sempre em dia.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-on-surface-variant">
            Saiba quantos comprimidos restam, quando cada medicamento acaba e receba um aviso antes de faltar.
          </p>
          <ul className="mt-8 flex flex-wrap gap-6 sm:gap-8">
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

      <section className="flex items-start justify-center px-4 py-10 sm:px-8 lg:items-center lg:py-16">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
