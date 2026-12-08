import { getSessao } from '@/lib/auth';
import { Navegacao } from '@/components/Navegacao';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile, user } = await getSessao();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Navegacao nome={profile?.nome ?? user.email ?? ''} email={user.email ?? ''} avatar={profile?.avatar ?? null} />
      <main className="flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
