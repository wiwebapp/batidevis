// src/app/[locale]/(dashboard)/dashboard/secteurs/SecteursPageContent.tsx
'use client';

import { AddSectorModal } from '@/components/dashboard/sectors/AddSectorModal';
import { SectorCard } from '@/components/dashboard/sectors/SectorCard';
import { UpgradeBanner } from '@/components/dashboard/shared/UpgradeBanner';

import { Button } from '@/components/ui/button';
import { Plan, ProSectorListRow } from '@/types';
import { LayoutGrid, Plus } from 'lucide-react';
import { useState } from 'react';

export interface SecteursPageContentProps {
  proSectors: ProSectorListRow[];
  questionCountBySector: Record<string, number>;
  availablePreconfiguredSectors: Array<{ id: string; name: string }>;
  plan: Plan;
  limitReached: boolean;
  counterLabel: string;
}

/**
 * Partie interactive de la page /dashboard/secteurs. Sortie de la page.tsx
 * (Server Component) car elle a besoin d'état React partagé: l'ouverture
 * de AddSectorModal doit être pilotée depuis Deux boutons différents
 * (barre du haut si des secteurs existent, bloc vide sinon) tout en ne
 * montant qu'UNE SEULE instance de la modale — sinon React démonte/remonte
 * le composant au moment où la page bascule de l'état vide à l'état liste,
 * ce qui referme la modale au pire moment (juste après le 1er ajout).
 */
export const SectorsPageContent = ({
  proSectors,
  questionCountBySector,
  availablePreconfiguredSectors,
  plan,
  limitReached,
  counterLabel,
}: SecteursPageContentProps) => {
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      {proSectors.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-text-secondary">{counterLabel}</p>
          <Button
            variant="primary"
            disabled={limitReached}
            onClick={() => setIsAddOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Ajouter un secteur
          </Button>
        </div>
      )}

      {proSectors.length === 0 ? (
        <div className="flex flex-col justify-center items-center h-[80vh] gap-3 py-20 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-md text-text-tertiary">
            <LayoutGrid className="h-10 w-10 text-text-tertiary" />
          </div>
          <h2 className="h4">Aucun secteur pour le moment</h2>
          <p className="max-w-sm text-sm text-text-secondary">
            Ajoutez votre premier secteur d&apos;activité pour commencer à créer
            vos questionnaires.
          </p>
          <Button
            variant="primary"
            className="mt-1"
            onClick={() => setIsAddOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Ajouter un secteur
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {proSectors.map((sector) => (
            <SectorCard
              key={sector.id}
              sector={sector}
              questionCount={questionCountBySector[sector.id] ?? 0}
            />
          ))}
        </div>
      )}

      {limitReached && (
        <UpgradeBanner
          title="Limite de secteurs atteinte"
          description="Passez à un plan supérieur pour ajouter d'avantage de secteurs d'activité."
        />
      )}

      <AddSectorModal
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        preconfiguredSectors={availablePreconfiguredSectors}
        plan={plan}
        initialSectorCount={proSectors.length}
      />
    </div>
  );
};
