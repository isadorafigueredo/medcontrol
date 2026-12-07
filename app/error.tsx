'use client';

export default function Erro({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-bold">Algo deu errado</h1>
      <p className="text-base text-on-surface-variant">Tente novamente. Se o problema continuar, recarregue a página.</p>
      <button type="button" onClick={reset} className="btn-primario">Tentar novamente</button>
    </main>
  );
}
