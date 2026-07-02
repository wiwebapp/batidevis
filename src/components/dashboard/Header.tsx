'use client';

import { usePathname, useRouter } from '@/i18n/navigation';
import { dashboardNavItems } from '@/lib/dashboard-nav';
import { createClient } from '@/lib/supabase/client';
import { Bell, LogOut, Menu, User } from 'lucide-react';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Logo } from '../ui/logo';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { SidebarNav } from './Sidebar';
import { getInitials } from '@/lib/utils';

interface HeaderProps {
  firstName?: string;
  lastName?: string;
  avatarUrl?: string | null;
}

// Déduit le titre affiché dans le header à partir du pathname actif,
// en réutilisant la même config que la Sidebar (source unique)
const getPageTitle = (pathname: string): string => {
  const match = dashboardNavItems.find((item) =>
    item.href === '/dashboard'
      ? pathname === item.href
      : pathname.startsWith(item.href),
  );
  return match?.label ?? 'Tableau de bord';
};

export const Header = ({ firstName, lastName, avatarUrl }: HeaderProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <header className="flex h-16 items-center justify-between shadow-sm bg-background-card px-4 md:px-6">
      <div className="flex items-center gap-3">
        {/* Déclencheur menu mobile - sidebar cachée en dessous de md  */}
        <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Ouvrir le menu"
              className="flex w-9 h-9 items-center justify-center rounded-sm text-text-secondary hover:bg-background-subtle md:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-60 p-0">
            <div className="flex h-16 items-center px-6">
              <Logo />
            </div>
            <SidebarNav onNavigate={() => setIsMobileNavOpen(false)} />
          </SheetContent>
        </Sheet>

        <h1 className="text-lg font-semibold text-text-primary">
          {getPageTitle(pathname)}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications - placeholder statique, logique à brancher plus tard */}
        <button
          type="button"
          aria-label="Notifications"
          className="flex w-9 h-9 items-center justify-center rounded-sm text-text-secondary hover:bg-background-subtle"
        >
          <Bell className="w-5 h-5" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            >
              <Avatar className="w-9 h-9">
                {avatarUrl && (
                  <AvatarImage src={avatarUrl} alt="Photo de profil" />
                )}
                <AvatarFallback className="bg-background-subtle text-text-secondary">
                  {getInitials(firstName, lastName)}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={() => router.push('/dashboard/parametres')}
            >
              <User className="h-4 w-4 shrink-0" />
              Mon profil
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              className="text-status-error"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
