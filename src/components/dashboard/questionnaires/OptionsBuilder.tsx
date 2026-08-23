// src/components/dashboard/questionnaires/OptionsBuilder.tsx

'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X } from 'lucide-react';

export interface OptionDraft {
  key: string; // identifiant local stable pour React — pad l'id DB (l'option n'existe peut-être pas encore en base)
  label: string;
}

export interface OptionsBuilderProps {
  options: OptionDraft[];
  onChange: (options: OptionDraft[]) => void;
  disabled?: boolean;
}

const MIN_OPTIONS = 2;

export const OptionsBuilder = ({
  options,
  onChange,
  disabled,
}: OptionsBuilderProps) => {
  const handleAdd = () =>
    onChange([...options, { key: crypto.randomUUID(), label: '' }]);

  const handleRemove = (key: string) =>
    onChange(options.filter((option) => option.key !== key));

  const handleLabelChange = (key: string, label: string) =>
    onChange(
      options.map((option) =>
        option.key === key ? { ...option, label } : option,
      ),
    );

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-text-secondary">
        Options de réponse
      </p>

      {options.map((option, index) => (
        <div key={option.key} className="flex items-center gap-2">
          <Input
            value={option.label}
            onChange={(e) => handleLabelChange(option.key, e.target.value)}
            placeholder={`Option ${index + 1}`}
            disabled={disabled}
            maxLength={200}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => handleRemove(option.key)}
            disabled={disabled || options.length <= MIN_OPTIONS}
            aria-label="Supprimer cette option"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleAdd}
        disabled={disabled}
        className="self-start"
      >
        <Plus className="w-4 h-4" />
        Ajouter une option
      </Button>

      {options.length < MIN_OPTIONS && (
        <p className="text-xs text-status-error">
          Au moins {MIN_OPTIONS} options sont requises.
        </p>
      )}
    </div>
  );
};
