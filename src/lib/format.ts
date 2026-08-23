// src/lib/format.ts

/**
 * Retourne la forme singulière ou plurielle d'un libellé selon une quantité.
 * @param count - La quantité utilisée pour choisir le libellé.
 * @param singular - Le libellé au singulier.
 * @param plural - Le libellé au pluriel, avec un « s » ajouté par défaut.
 * @returns Le libellé au singulier ou au pluriel.
 */
export const pluralize = (
  count: number,
  singular: string,
  plural = `${singular}s`,
): string => (count > 1 ? plural : singular);

/**
 * Formate une quantité avec son libellé au singulier ou au pluriel.
 * @param count - La quantité à afficher.
 * @param singular - Le libellé au singulier.
 * @param plural - Le libellé au pluriel, avec un « s » ajouté par défaut.
 * @returns La quantité suivie du libellé adapté.
 */
export const formatCountLabel = (
  count: number,
  singular: string,
  plural = `${singular}s`,
): string => `${count} ${pluralize(count, singular, plural)}`;

/**
 * Formate une fourchette de prix en euros.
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
 * Formate une date ISO en format court.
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
