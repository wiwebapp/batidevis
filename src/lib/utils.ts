// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Retourne les initiales d'une personne based on their first and last name.
 * @param firstName  
 * @param lastName 
 * @returns Les initiales en majuscules, ou '?' si aucun nom n'est fourni.
 */
export const getInitials = (firstName?: string, lastName?: string): string => {
  const first = firstName?.[0] ?? '';
  const last = lastName?.[0] ?? '';
  return (first + last).toUpperCase() || '?';
};
