// src/components/dashboard/QuoteStatusBadge.tsx
import { Badge } from '@/components/ui/badge';
import { QuoteStatus } from '@/types';

export interface QuoteStatusBadgeProps {
  status: QuoteStatus;
}

/**
 * Le badge des types de tarifs est toujours "neutral", mais ceci concerne
 * le STATUT du devis, pas un type de tarif - on garde donc une couleur
 * sémantique ici (vert = envoyé, neutre = expiré)
 */
const statusConfig: Record<
  QuoteStatus,
  { label: string; variant: 'success' | 'neutral' }
> = {
  sent: {
    label: 'Envoyé',
    variant: 'success',
  },
  expired: {
    label: 'Expiré',
    variant: 'neutral',
  },
};

export const QuoteStatusBadge = ({ status }: QuoteStatusBadgeProps) => {
  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
};
