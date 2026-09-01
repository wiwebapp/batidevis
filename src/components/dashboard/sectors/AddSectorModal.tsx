// src/components/dashboard/sectors/AddSectorModal.tsx
'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { addCustomSector, addPreconfiguredSector } from '@/lib/actions/sectors';
import { canAddCustomSector, isSectorLimitReached } from '@/lib/plans';
import type { Plan } from '@/types';
import React, { useState } from 'react';
import { toast } from 'sonner';

export interface AddSectorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preconfiguredSectors: Array<{ id: string; name: string }>;
  plan: Plan;
  initialSectorCount: number;
}

/**
 * Modale d'ajout de secteur: une liste de secteurs préconfigurés (un bouton
 * "Ajouter" par ligne, ajout indépendant) + un champ secteur personnalisé
 * (réservé Pro/Business). Reste ouverte après un ajout pour permettre
 * d'en ajouter plusieurs d'affilée (utile en onboarding)
 *
 * Composant entièrement contrôlé (open/onOpenChange): le parent
 * (SecteursPageContent) possède l'état d'ouverture, pour n'avoir qu'une
 * seule instance montée quel que soit l'état vide/liste de la page.
 */
export const AddSectorModal = ({
  open,
  onOpenChange,
  preconfiguredSectors,
  plan,
  initialSectorCount,
}: AddSectorModalProps) => {
  const [availableSectors, setAvailableSectors] =
    useState(preconfiguredSectors);
  const [currentCount, setCurrentCount] = useState(initialSectorCount);

  // On garde en mémoire les props précédentes pour détecter un changement
  const [prevPreconfiguredSectors, setPrevPreconfiguredSectors] =
    useState(preconfiguredSectors);
  const [prevInitialSectorCount, setPrevInitialSectorCount] =
    useState(initialSectorCount);

  // Si les props changent (ex: après un ajout depuis la page, pas depuis la modale),
  // on met à jour l'état interne pour refléter les nouvelles données
  if (preconfiguredSectors !== prevPreconfiguredSectors) {
    setPrevPreconfiguredSectors(preconfiguredSectors);
    setAvailableSectors(preconfiguredSectors);
  }
  if (initialSectorCount !== prevInitialSectorCount) {
    setPrevInitialSectorCount(initialSectorCount);
    setCurrentCount(initialSectorCount);
  }

  // Gestion des ajouts: on garde un état "pending" par ligne pour désactiver le bouton
  // et un état d'erreur par ligne pour afficher un message si l'ajout échoue
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});

  const [customName, setCustomName] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);
  const [isCustomPending, setIsCustomPending] = useState(false);

  const canCustom = canAddCustomSector(plan);
  const limitReached = isSectorLimitReached(plan, currentCount);

  const handleAddPreconfigured = async (sectorId: string) => {
    setPendingIds((prev) => new Set(prev).add(sectorId));
    setRowErrors((prev) => ({ ...prev, [sectorId]: '' }));

    const sectorName = availableSectors.find((s) => s.id === sectorId)?.name;
    const result = await addPreconfiguredSector(sectorId);

    setPendingIds((prev) => {
      const next = new Set(prev);
      next.delete(sectorId);
      return next;
    });

    if (!result.success) {
      setRowErrors((prev) => ({
        ...prev,
        [sectorId]: result.error ?? 'Erreur.',
      }));
      return;
    }

    toast.success(`Secteur « ${sectorName ?? ''} » ajouté.`);
    setAvailableSectors((prev) => prev.filter((s) => s.id !== sectorId));
    setCurrentCount((prev) => prev + 1);
  };

  const handleAddCustom = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsCustomPending(true);
    setCustomError(null);

    const trimmedName = customName.trim();
    const result = await addCustomSector(customName);
    setIsCustomPending(false);

    if (!result.success) {
      setCustomError(result.error ?? 'Erreur');
      return;
    }

    toast.success(`Secteur « ${trimmedName} » ajouté.`);
    setCustomName('');
    setCurrentCount((prev) => prev + 1);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0">
        <DialogHeader>
          <DialogTitle>Ajouter un secteur</DialogTitle>
        </DialogHeader>

        <DialogBody className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-text-secondary">
              Secteurs préconfigurés
            </p>

            {availableSectors.length === 0 ? (
              <p className="mt-2 text-sm text-text-tertiary">
                Tous les secteurs préconfigurés ont déjà été ajoutés.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {availableSectors.map((sector) => (
                  <li
                    key={sector.id}
                    className="flex items-center justify-between gap-3 rounded-sm border border-border-default px-3 py-2"
                  >
                    <span className="text-sm text-text-primary">
                      {sector.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {rowErrors[sector.id] && (
                        <span className="text-xs text-status-error">
                          {rowErrors[sector.id]}
                        </span>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pendingIds.has(sector.id) || limitReached}
                        onClick={() => handleAddPreconfigured(sector.id)}
                      >
                        {pendingIds.has(sector.id) ? 'Ajout...' : 'Ajouter'}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Separator />

          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-text-secondary">
                Secteur personnalisé
              </p>
              {!canCustom && <Badge variant="neutral">PRO</Badge>}
            </div>

            {canCustom ? (
              <form
                onSubmit={handleAddCustom}
                className="mt-2 flex flex-col gap-1.5"
              >
                <Label htmlFor="custom-sector-name" className="sr-only">
                  Nom du secteur personnalisé
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="custom-sector-name"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Ex: Rénovation extérieure"
                    maxLength={100}
                    disabled={isCustomPending || limitReached}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={
                      isCustomPending || limitReached || !customName.trim()
                    }
                  >
                    {isCustomPending ? 'Ajout...' : 'Ajouter'}
                  </Button>
                </div>
                {customError && (
                  <p className="text-sm text-status-error">{customError}</p>
                )}
              </form>
            ) : (
              <Input
                disabled
                placeholder="Réservé aux plan Pro et Business"
                className="mt-2"
              />
            )}
          </div>

          {limitReached && (
            <p className="text-sm text-status-warning">
              Vous avez atteint la limite de secteurs de votre plan.
            </p>
          )}
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
