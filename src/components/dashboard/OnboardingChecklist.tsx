// src/components/dashboard/OnboardingChecklist.tsx
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export interface OnboardingChecklistItem {
  label: string;
  href: string;
  done: boolean;
}

export interface OnboardingChecklistProps {
  items: OnboardingChecklistItem[];
}

export const OnboardingChecklist = ({ items }: OnboardingChecklistProps) => {
  const allDone = items.every((item) => item.done);

  // La checklist disparaît une fois complétée
  if (allDone) return null;

  return (
    <div className="rounded-md border border-border-default bg-background-card p-4">
      <h3 className="h4">Pour bien démarrer</h3>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary"
            >
              <span
                className={cn(
                  'flex w-4 h-4 shrink-0 items-center justify-center rounded-full border',
                  item.done
                    ? 'border-status-success bg-status-success text-white'
                    : 'border-border-default',
                )}
              >
                {item.done && <Check className="w-3 h-3" />}
              </span>
              <span
                className={cn(item.done && 'text-text-tertiary line-through')}
              >
                {item.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};
