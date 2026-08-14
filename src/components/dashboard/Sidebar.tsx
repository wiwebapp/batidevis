// src/components/dashboard/Sidebar.tsx
'use client';

import { Link, usePathname } from '@/i18n/navigation';
import { dashboardNavGroups } from '@/lib/dashboard-nav';
import { cn } from '@/lib/utils';
import { Logo } from '../ui/logo';

export interface SidebarNavProps {
  onNavigate?: () => void;
}

// Contenu de navigation partagé entre la sidebar desktop et le panneau mobile.
const SidebarNav = ({ onNavigate }: SidebarNavProps) => {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col gap-6 overflow-auto px-3 py-4">
      {dashboardNavGroups.map((group, groupIndex) => (
        <div key={groupIndex} className="flex flex-col gap-1">
          {group.items.map((item) => {
            const isActive =
              item.href === '/dashboard'
                ? pathname === item.href
                : pathname.startsWith(item.href);

            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  'flex items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-primary/10 text-text-primary [&_svg]:text-brand-primary'
                    : 'text-text-secondary hover:bg-background-subtle hover:text-text-primary',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
          {groupIndex < dashboardNavGroups.length - 1 && (
            <div className="my-2 border-t border-border-subtle" />
          )}
        </div>
      ))}
    </nav>
  );
};

// Sidebar desktop - fixe, 240px, cachée en dessous du breakpoint md.
export const Sidebar = () => {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border-default bg-background-card md:flex">
      <div className="flex h-16 items-center px-6">
        <Logo />
      </div>
      <SidebarNav />
    </aside>
  );
};

export { SidebarNav };
