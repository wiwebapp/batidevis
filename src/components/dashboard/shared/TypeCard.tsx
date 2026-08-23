// src/components/dashboard/shared/TypeCard.tsx

'use client';

import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

export interface TypeCardProps {
  icon: LucideIcon;
  label: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export const TypeCard = ({
  icon: Icon,
  label,
  selected,
  onClick,
  disabled,
}: TypeCardProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-pressed={selected}
    className={cn(
      'flex flex-col items-center gap-2 rounded-md border p-3 text-center text-sm transition-colors',
      selected
        ? 'border-brand-primary bg-brand-primary/10 text-brand-dark'
        : 'border-border-default text-text-secondary hover:bg-background-subtle',
      disabled && 'cursor-not-allowed opacity-50',
    )}
  >
    <Icon className="w-5 h-5" />
    <span className="leading-tight">{label}</span>
  </button>
);
