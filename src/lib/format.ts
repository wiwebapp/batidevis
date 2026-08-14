// src/lib/format.ts
// Formatage d'une fourchette de devis, ex (1200, 1800) -> "1 200 - 1 800 €"
export const formatCurrencyRange = (min: number, max: number): string => {
  const formatter = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  });
  return `${formatter.format(min)} - ${formatter.format(max)} €`;
};

// Formatage court d'une date ISO, ex: "2025-05-12..." -> "12 mai 2025"
export const formatDateShort = (isoDate: string): string => {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(isoDate));
};
