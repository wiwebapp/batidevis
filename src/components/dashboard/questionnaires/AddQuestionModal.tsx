// src/components/dashboard/questionnaires/AddQuestionModal.tsx

'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { MergedQuestion } from '@/types';
import { QuestionForm } from './QuestionForm';

export interface AddQuestionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  proSectorId: string;
  editingQuestion: MergedQuestion | null;
}

export const AddQuestionModal = ({
  open,
  onOpenChange,
  proSectorId,
  editingQuestion,
}: AddQuestionModalProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-lg gap-0">
      <DialogHeader>
        <DialogTitle>
          {editingQuestion ? 'Modifier la question' : 'Ajouter une question'}
        </DialogTitle>
      </DialogHeader>

      <QuestionForm
        key={editingQuestion?.id ?? 'new'}
        proSectorId={proSectorId}
        editingQuestion={editingQuestion}
        onSuccess={() => onOpenChange(false)}
        onCancel={() => onOpenChange(false)}
      />
    </DialogContent>
  </Dialog>
);
