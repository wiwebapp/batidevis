// src/app/[locale]/(dashboard)/dashboard/questionnaires/QuestionnairesPageContent.tsx

'use client';

import { AddQuestionModal } from '@/components/dashboard/questionnaires/AddQuestionModal';
import { QuestionRow } from '@/components/dashboard/questionnaires/QuestionRow';
import { SectorsSidebar } from '@/components/dashboard/shared/SectorsSidebar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { reorderQuestions } from '@/lib/actions/questionnaires';
import { pluralize } from '@/lib/format';
import { canAddCustomQuestion } from '@/lib/plans';
import {
  computeReorderUpdates,
  reorderQuestions as reorderQuestionsPure,
} from '@/lib/questions';
import { getSectorDisplayName } from '@/lib/sectors';
import type { MergedQuestion, Plan, ProSectorListRow } from '@/types';
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { useOptimistic, useState, useTransition } from 'react';
import { toast } from 'sonner';

export interface QuestionnairesPageContentProps {
  sectors: ProSectorListRow[];
  selectedSectorId: string;
  questions: MergedQuestion[];
  plan: Plan;
}

export const QuestionnairesPageContent = ({
  sectors,
  selectedSectorId,
  questions,
  plan,
}: QuestionnairesPageContentProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<MergedQuestion | null>(
    null,
  );
  const [, startTransition] = useTransition();

  // `questions` (props) reste la source de vérité serveur. optimisticQuestions
  // s'aligne dessus automatiquement à chaque nouveau render — pas besoin de
  // comparer/réinitialiser manuellement quand on change de secteur (la
  // navigation via SectorsSidebar fait arriver un nouveau tableau `questions`
  // ici, useOptimistic s'y recale tout seul).
  const [optimisticQuestions, setOptimisticQuestions] = useOptimistic(
    questions,
    (_current, next: MergedQuestion[]) => next,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = optimisticQuestions.findIndex((q) => q.id === active.id);
    const newIndex = optimisticQuestions.findIndex((q) => q.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newOrderIds = arrayMove(
      optimisticQuestions.map((q) => q.id),
      oldIndex,
      newIndex,
    );
    const reordered = reorderQuestionsPure(optimisticQuestions, newOrderIds);
    const updates = computeReorderUpdates(reordered);
    if (updates.length === 0) return;

    startTransition(async () => {
      setOptimisticQuestions(
        reordered.map((question, index) => ({ ...question, position: index })),
      );

      const result = await reorderQuestions(updates);
      if (!result.success) {
        toast.error(
          result.error ?? 'Erreur lors de la réorganisation des questions.',
        );
        // Pas de rollback manuel nécessaire : la transition se termine,
        // useOptimistic retombe sur `questions` (les vraies données serveur,
        // inchangées puisque l'écriture a échoué).
      }
    });
  };

  const canAdd = canAddCustomQuestion(plan);

  const handleAddClick = () => {
    if(!canAdd) return;
    setEditingQuestion(null);
    setIsModalOpen(true);
  };

  const handleEdit = (question: MergedQuestion) => {
    setEditingQuestion(question);
    setIsModalOpen(true);
  };

  const selectedSector = sectors.find(
    (sector) => sector.id === selectedSectorId,
  );

  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <SectorsSidebar sectors={sectors} selectedSectorId={selectedSectorId} />

      <div className="flex-1 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1.5">
            <h2 className="h4">
              {pluralize(optimisticQuestions.length, 'Question')} -{' '}
              {selectedSector
                ? getSectorDisplayName(selectedSector)
                : 'Secteur'}
            </h2>
            <p className="text-sm text-text-secondary">
              {optimisticQuestions.length}{' '}
              {pluralize(optimisticQuestions.length, 'question')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!canAdd && <Badge variant="neutral">PRO</Badge>}
            <Button
              variant="primary"
              size="sm"
              onClick={handleAddClick}
              disabled={!canAdd}
              title={!canAdd ? 'Réservé aux plans Pro et Business' : undefined}
            >
              <Plus className="h-4 w-4" />
              Ajouter une question
            </Button>
          </div>
        </div>

        {optimisticQuestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border-default py-16 text-center">
            <p className="text-sm text-text-secondary">
              Aucune question pour ce secteur pour le moment.
            </p>
          </div>
        ) : (
          <DndContext
            id="questionnaire-questions"
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={optimisticQuestions.map((q) => q.id)}
              strategy={verticalListSortingStrategy}
            >
              <ul className="flex flex-col gap-2">
                {optimisticQuestions.map((question) => (
                  <QuestionRow
                    key={question.id}
                    question={question}
                    onEdit={handleEdit}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <AddQuestionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        proSectorId={selectedSectorId}
        editingQuestion={editingQuestion}
      />
    </div>
  );
};
