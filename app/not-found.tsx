import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-bold">Página não encontrada</h1>
      <Link href="/" className="btn-primario">Voltar ao painel</Link>
    </main>
  );
}
