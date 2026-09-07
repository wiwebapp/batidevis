// src/components/dashboard/questionnaires/QuestionRow.tsx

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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  deleteCustomQuestion,
  toggleQuestionHidden,
} from '@/lib/actions/questionnaires';
import { getQuestionSourceLabel, getQuestionTypeLabel } from '@/lib/questions';
import { cn } from '@/lib/utils';
import type { MergedQuestion } from '@/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Eye,
  EyeClosed,
  GripVertical,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

export interface QuestionRowProps {
  question: MergedQuestion;
  onEdit: (question: MergedQuestion) => void;
}

/**
 * Ligne draggable d'une question (préconfigurée ou custom). Le menu
 * d'actions varie selon la source : Masquer/Démasquer pour une
 * préconfigurée, Modifier/Supprimer pour une custom (jamais les deux —
 * rappel: une préconfigurée n'est ni éditable ni supprimable).
 */
export const QuestionRow = ({ question, onEdit }: QuestionRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });
  const [isPending, startTransition] = useTransition();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleToggleHidden = () => {
    startTransition(async () => {
      const result = await toggleQuestionHidden(
        question.id,
        !question.is_hidden,
      );
      if (!result.success) {
        toast.error(
          result.error ?? 'Erreur lors de la mise à jour de la question.',
        );
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteCustomQuestion(question.id);
      if (!result.success) {
        toast.error(
          result.error ?? 'Erreur lors de la suppression de la question.',
        );
      } else {
        toast.success('Question supprimée.');
      }
      setIsDeleteDialogOpen(false);
    });
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 rounded-md border border-border-default bg-background-card px-3 py-3',
        isDragging && 'opacity-50',
        question.is_hidden && 'opacity-60',
      )}
    >
      <button
        type="button"
        className="cursor-grab touch-none text-text-tertiary hover:text-text-secondary active:cursor-grabbing"
        aria-label={`Réordonner : ${question.label}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="flex flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium text-text-primary">
          {question.label}
        </span>
        <span className="text-xs text-text-secondary">
          <Badge variant="neutral">{getQuestionTypeLabel(question.type)}</Badge>
          {question.is_required ? ' . Obligatoire' : ' . Optionnel'}
          {question.is_hidden ? ' . Masquée' : ''}
        </span>
      </div>

      <Badge variant="neutral" className="text-text-tertiary">
        {getQuestionSourceLabel(question.source)}
      </Badge>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            disabled={isPending}
            aria-label="Actions"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          {question.source === 'preconfigured' ? (
            <DropdownMenuItem onSelect={handleToggleHidden}>
              {question.is_hidden ? (
                <>
                  <Eye className="w-4 h-4" /> Démasquer
                </>
              ) : (
                <>
                  <EyeClosed className="w-4 h-4" /> Masquer
                </>
              )}
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onSelect={() => onEdit(question)}>
                <Pencil className="w-4 h-4" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => setIsDeleteDialogOpen(true)}
                className="text-status-error focus:text-status-error"
              >
                <Trash2 className="h-4 w-4" />
                Supprimer
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette question ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La question <span className="font-semibold">&quot;
               {question.label}&quot;</span>  et ses
              options seront définitivement supprimées.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isPending}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
};
