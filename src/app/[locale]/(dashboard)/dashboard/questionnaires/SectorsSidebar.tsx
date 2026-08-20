// src/app/[locale]/(/dashboard)/dashboard/questionnaires/SectorsSidebar.tsx

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { ProSectorListRow } from '@/types';

export interface SectorsSidebarProps {
  sectors: ProSectorListRow[];
  selectedSectorId: string;
}

const getSectorDisplayName = (sector: ProSectorListRow): string =>
  sector.custom_sector_name ?? sector.preconfigured_sectors?.name ?? 'Secteur';

export const SectorsSidebar = ({
  sectors,
  selectedSectorId,
}: SectorsSidebarProps) => (
  <nav
    aria-label="Secteurs d'activité"
    className="flex w-full flex-col gap-1 sm:w-56"
  >
    {sectors.map((sector) => {
      const isActive = sector.id === selectedSectorId;
      return (
        <Link
          key={sector.id}
          href={`/dashboard/questionnaires?sector=${sector.id}`}
          className={cn(
            'flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors',
            isActive
              ? 'bg-brand-primary/10 font-medium text-brand-dark'
              : 'text-text-secondary hover:bg-background-subtle hover:text-text-primary',
          )}
          aria-current={isActive ? 'page' : undefined}
        >
          <span>{getSectorDisplayName(sector)}</span>
          {!sector.is_active && (
            <span className="text-xs text-text-tertiary">Inactif</span>
          )}
        </Link>
      );
    })}
  </nav>
);
