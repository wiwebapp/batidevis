// src/components/dashboard/shared/EmptyState.tsx

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import type { LucideIcon } from 'lucide-react';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref,
}: EmptyStateProps) => (
  <div className="flex h-[80vh] flex-col items-center justify-center gap-3 py-20 text-center">
    <Icon className="h-10 w-10 text-text-tertiary" />
    <h2 className="h4">{title}</h2>
    <p className="max-w-sm text-sm text-text-secondary">{description}</p>
    {ctaLabel && ctaHref && (
      <Button variant="primary" className="mt-1" asChild>
        <Link href={ctaHref}>{ctaLabel}</Link>
      </Button>
    )}
  </div>
);
