'use client';

export default function ErroGlobal({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <h1>Algo deu errado</h1>
        <button type="button" onClick={reset} style={{ minHeight: 48, padding: '0 20px', fontSize: 16 }}>
          Tentar novamente
        </button>
      </body>
    </html>
  );
}
