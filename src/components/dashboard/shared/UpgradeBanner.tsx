// src/components/dashboard/UpgradeBanner.tsx

import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export interface UpgradeBannerProps {
  title: string;
  description: string;
  ctaLabel?: string;
}

/**
 * Bandeau incitant à l'upgrade de plan. Réutilisé sur toutes les pages
 * dashboard qui ont les fonctionnalités verrouillées par plan
 * (Secteurs, Apparence, Statistiques...).
 */
export const UpgradeBanner = ({
  title,
  description,
  ctaLabel = 'Voir les plans',
}: UpgradeBannerProps) => {
  return (
    <div className="flex flex-col gap-3 rounded-md border border-brand-primary/30 bg-brand-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h4 className="h4">{title}</h4>
        <p className="mt-1 text-sm text-text-secondary">{description}</p>
      </div>
      <Button asChild variant="primary" size="sm" className="shrink-0">
        <Link href={'/dashboard/parametres'}>{ctaLabel}</Link>
      </Button>
    </div>
  );
};
