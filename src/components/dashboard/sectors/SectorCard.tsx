// src/components/dashboard/sectors/SectorCard.tsx
'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  deleteSector,
  renameCustomSector,
  toggleSectorActive,
} from '@/lib/actions/sectors';
import { pluralize } from '@/lib/format';
import { getSectorDisplayName } from '@/lib/sectors';
import { ProSectorListRow } from '@/types';
import { MoreVertical } from 'lucide-react';
import React, { useState, useTransition } from 'react';
import { toast } from 'sonner';

export interface SectorCardProps {
  sector: ProSectorListRow;
  questionCount: number;
}

export const SectorCard = ({ sector, questionCount }: SectorCardProps) => {
  const isCustom = sector.preconfigured_sector_id === null;
  const sectorName = getSectorDisplayName(sector);

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [nameInput, setNameInput] = useState(sector.custom_sector_name ?? '');
  const [renameError, setRenameError] = useState<string | null>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleToggleActive = () => {
    setError(null);
    const nextActive = !sector.is_active;
    startTransition(async () => {
      const result = await toggleSectorActive(sector.id, nextActive);
      if (!result.success) {
        setError(result.error ?? 'Erreur lors de la mise à jour.');
        return;
      }
      toast.success(`Secteur ${nextActive ? 'activé' : 'désactivé'}.`);
    });
  };

  const handleRenameSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRenameError(null);
    startTransition(async () => {
      const result = await renameCustomSector(sector.id, nameInput);
      if (!result.success) {
        setRenameError(result.error ?? 'Erreur lors du renommage.');
        return;
      }
      toast.success('Secteur renommé.');
      setIsRenameOpen(false);
    });
  };

  const handleDeleteConfirm = () => {
    setDeleteError(null);
    startTransition(async () => {
      const result = await deleteSector(sector.id);
      if (!result.success) {
        setDeleteError(result.error ?? 'Erreur lors de la suppression.');
        return;
      }
      toast.success(`Secteur « ${sectorName} » supprimé.`);
      setIsDeleteOpen(false);
    });
  };

  return (
    <div className="flex flex-col gap-2 rounded-md border border-border-default bg-background-card p-4">
      <div className="flex items-start justify-between gap-2">
        <h2 className="h4 truncate">{sectorName}</h2>

        <div className="flex shrink-0 items-center gap-1">
          <Badge variant={sector.is_active ? 'success' : 'neutral'}>
            {sector.is_active ? 'Actif' : 'Inactif'}
          </Badge>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={isPending}
                aria-label={`Actions pour ${sectorName}`}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              onCloseAutoFocus={(e) => e.preventDefault()}
            >
              <DropdownMenuItem onSelect={handleToggleActive}>
                {sector.is_active ? 'Désactiver' : 'Activer'}
              </DropdownMenuItem>

              {isCustom && (
                <DropdownMenuItem
                  onSelect={() => {
                    setNameInput(sector.custom_sector_name ?? '');
                    setRenameError(null);
                    setIsRenameOpen(true);
                  }}
                >
                  Modifier
                </DropdownMenuItem>
              )}

              <DropdownMenuItem
                variant="destructive"
                onSelect={() => {
                  setDeleteError(null);
                  setIsDeleteOpen(true);
                }}
              >
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <p className="text-sm text-text-secondary">
        {questionCount} {pluralize(questionCount, 'question')}
      </p>
      {error && <p className="text-sm text-status-error">{error}</p>}
      {/* Modale de renommage — secteurs custom uniquement */}
      <Dialog open={isRenameOpen} onOpenChange={setIsRenameOpen}>
        <DialogContent className="gap-0">
          <DialogHeader className='gap-1.5'>
            <DialogTitle>Modifier le secteur</DialogTitle>
            <DialogDescription>
              Renommer ce secteur personnalisé.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleRenameSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <DialogBody className="flex flex-col gap-1.5">
              <Label htmlFor={`sector-name-${sector.id}`}>Nom du secteur</Label>
              <Input
                id={`sector-name-${sector.id}`}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={100}
                required
                disabled={isPending}
                autoFocus
              />
              {renameError && (
                <p className="text-sm text-status-error">{renameError}</p>
              )}
            </DialogBody>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsRenameOpen(false)}
                disabled={isPending}
              >
                Annuler
              </Button>
              <Button type="submit" variant="primary" disabled={isPending}>
                {isPending ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmation de suppression — irréversible, supprime aussi les 
      questions/tarifs de ce secteur (ON DELETE CASCADE) */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Supprimer &laquo;&nbsp;{sectorName}&nbsp;&raquo; ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Toutes les questions et tarifs
              configurés pour ce secteur seront définitivement supprimés.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteError && (
            <p className="text-sm text-status-error">{deleteError}</p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={(e) => {
                e.preventDefault();
                handleDeleteConfirm();
              }}
            >
              {isPending ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
