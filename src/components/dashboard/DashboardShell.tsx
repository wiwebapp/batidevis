// src/components/dashboard/DashboardShell.tsx
import { createClient } from '@/lib/supabase/server';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export interface DashboardShellProps {
  children: React.ReactNode;
}

/**
 * Server Component: récupère les infos de profil nécessaires au Header
 * (nom, prénom, avatar) puis assemble Sidebar + Header + contenu de la page.
 * À utiliser à l’intérieur de (dashboard)/layout.tsx existant, qui gère déjà
 * la vérification de session - ce composant ne fait aucune vérification auth.
 */
export const DashboardShell = async ({ children }: DashboardShellProps) => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let firstName: string | undefined;
  let lastName: string | undefined;
  let avatarUrl: string | null = null;

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('first_name, last_name, avatar_url')
      .eq('id', user.id)
      .single();

    firstName = profile?.first_name;
    lastName = profile?.last_name;
    avatarUrl = profile?.avatar_url ?? null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background-page">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          firstName={firstName}
          lastName={lastName}
          avatarUrl={avatarUrl}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
};
