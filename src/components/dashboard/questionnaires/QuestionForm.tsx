// src/components/dashboard/questionnaires/QuestionForm.tsx

'use client';

import { TypeCard } from '@/components/dashboard/shared/TypeCard';
import { Button } from '@/components/ui/button';
import { DialogBody, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  addCustomQuestion,
  getCustomQuestionOptions,
  updateCustomQuestion,
} from '@/lib/actions/questionnaires';
import { QUESTION_TYPE_LABELS, isChoiceType } from '@/lib/questions';
import type { MergedQuestion, QuestionType } from '@/types';
import {
  AlignLeft,
  CheckSquare,
  CircleDot,
  Hash,
  Image,
  Images,
  PlusSquare,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { OptionsBuilder, type OptionDraft } from './OptionsBuilder';

export interface QuestionFormProps {
  proSectorId: string;
  editingQuestion: MergedQuestion | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const TYPE_ICONS: Record<QuestionType, LucideIcon> = {
  text: AlignLeft,
  number: Hash,
  single_choice: CircleDot,
  multi_choice: CheckSquare,
  single_visual: Image,
  multi_visual: Images,
  counter: PlusSquare,
};

const TYPE_ORDER: QuestionType[] = [
  'text',
  'number',
  'single_choice',
  'multi_choice',
  'single_visual',
  'multi_visual',
  'counter',
];

const createEmptyOptions = (): OptionDraft[] => [
  { key: crypto.randomUUID(), label: '' },
  { key: crypto.randomUUID(), label: '' },
];

export const QuestionForm = ({
  proSectorId,
  editingQuestion,
  onSuccess,
  onCancel,
}: QuestionFormProps) => {
  const isEditing = editingQuestion !== null;

  const [selectedType, setSelectedType] = useState<QuestionType>(
    editingQuestion?.type ?? 'text',
  );
  const [label, setLabel] = useState(editingQuestion?.label ?? '');
  const [unit, setUnit] = useState(editingQuestion?.unit ?? '');
  const [isRequired, setIsRequired] = useState(
    editingQuestion?.is_required ?? true,
  );
  const [options, setOptions] = useState<OptionDraft[]>(createEmptyOptions());
  const [isLoadingOptions, setIsLoadingOptions] = useState(
    () => isEditing && isChoiceType(editingQuestion.type),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing || !isChoiceType(editingQuestion.type)) return;

    let cancelled = false;
    getCustomQuestionOptions(editingQuestion.id).then((result) => {
      if (cancelled) return;
      if (!result.success) {
        setError(result.error);
        setIsLoadingOptions(false);
        return;
      }
      setOptions(
        result.options.length > 0
          ? result.options.map((option) => ({
              key: option.id,
              label: option.label,
            }))
          : createEmptyOptions(),
      );
      setIsLoadingOptions(false);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const needsOptions = isChoiceType(selectedType);

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const input = {
      label,
      type: selectedType,
      unit: selectedType === 'number' && unit.trim() ? unit.trim() : null,
      is_required: isRequired,
      options: needsOptions
        ? options.map((option) => ({ label: option.label }))
        : undefined,
    };

    const result = isEditing
      ? await updateCustomQuestion(editingQuestion.id, input)
      : await addCustomQuestion(proSectorId, input);

    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error ?? "Erreur lors de l'enregistrement.");
      return;
    }

    toast.success(isEditing ? 'Question modifiée.' : 'Question ajoutée.');
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <DialogBody className="flex flex-col gap-4 py-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="question-label">Intitulé de la question</Label>
          <Input
            id="question-label"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Ex : Quel est l'état de la toiture ?"
            maxLength={200}
            required
            disabled={isSubmitting}
            autoFocus
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="space-y-0.5">
            <Label>Type de réponse</Label>
            <span className="text-xs text-text-secondary">
              Choisissez comment le client va répondre à cette question
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TYPE_ORDER.map((type) => (
              <TypeCard
                key={type}
                icon={TYPE_ICONS[type]}
                label={QUESTION_TYPE_LABELS[type]}
                selected={selectedType === type}
                onClick={() => setSelectedType(type)}
                disabled={isSubmitting}
              />
            ))}
          </div>
        </div>

        {selectedType === 'number' && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="question-unit">Unité (optionnel)</Label>
            <Input
              id="question-unit"
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              placeholder="Ex : m², heures..."
              maxLength={20}
              disabled={isSubmitting}
            />
          </div>
        )}

        {needsOptions &&
          (isLoadingOptions ? (
            <p className="text-sm text-text-tertiary">
              Chargement des options...
            </p>
          ) : (
            <OptionsBuilder
              options={options}
              onChange={setOptions}
              disabled={isSubmitting}
            />
          ))}

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="question-required" className="cursor-pointer">
              Question obligatoire
            </Label>
            <span className="text-xs text-text-secondary">
              Le client doit répondre pour continuer
            </span>
          </div>
          <Switch
            id="question-required"
            checked={isRequired}
            onCheckedChange={setIsRequired}
            disabled={isSubmitting}
          />
        </div>

        {error && <p className="text-sm text-status-error">{error}</p>}
      </DialogBody>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={
            isSubmitting || (needsOptions && error !== null && isEditing)
          }
        >
          {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </DialogFooter>
    </form>
  );
};
