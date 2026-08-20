// src/lib/format.ts

/**
 * Formatte une fourchette de prix en euros.
 * @param min - Le prix minimum
 * @param max - Le prix maximum
 * @returns La chaîne formatée, ex: "1 200 - 1 800 €"
 */
export const formatCurrencyRange = (min: number, max: number): string => {
  const formatter = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  });
  return `${formatter.format(min)} - ${formatter.format(max)} €`;
};

/**
 * Formatte une date ISO en format court.
 * @param isoDate - La date au format ISO, ex: "2025-05-12T14:30:00Z"
 * @returns La date formatée, ex: "12 mai 2025"
 */
export const formatDateShort = (isoDate: string): string => {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(isoDate));
};
