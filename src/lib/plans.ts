// src/lib/plan.ts
import type { Plan } from '@/types';

/**
 * Limites et fonctionnalités par plan tarifaire.
 * `null` = illimité.
 */
export interface PlanLimits {
  maxSectors: number | null;
  customSectorsAllowed: boolean;
  maxQuotesPerMonth: number | null;
  maxUsers: number;
  customQuestionAllowed: boolean;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    maxSectors: 1,
    customSectorsAllowed: false,
    maxQuotesPerMonth: 10,
    maxUsers: 1,
    customQuestionAllowed: false,
  },
  pro: {
    maxSectors: 5,
    customSectorsAllowed: true,
    maxQuotesPerMonth: 50,
    maxUsers: 1,
    customQuestionAllowed: true,
  },
  business: {
    maxSectors: null,
    customSectorsAllowed: true,
    maxQuotesPerMonth: null,
    maxUsers: 3,
    customQuestionAllowed: true,
  },
};

/**
 * Nombre maximum de secteurs pour un plan donné.
 * Retourne `null` si illimité (plan Business)
 *
 * @param plan - Le plan tarifaire du pro
 * @returns Le nombre maximum de secteurs pour ce plan, ou `null` si illimité
 */
export const getSectorLimit = (plan: Plan): number | null => {
  return PLAN_LIMITS[plan].maxSectors;
};

/**
 * Vérifie si la limite de secteurs est atteintes.
 * Règle métier:
 *  - Un secteur désactivé compte toujours dans la limite
 *  - Seule la suppression libère une place. `currentCount` doit donc inclure tous
 *    tous les pro_sectors du pro (actifs ET inactifs), jamais un sous-ensemble filtré.
 *
 * @param plan - Le plan tarifaire du pro
 * @param currentCount - Le nombre actuel de secteurs du pro (actifs + inactifs)
 * @returns true si la limite est atteinte, false sinon
 */
export const isSectorLimitReached = (
  plan: Plan,
  currentCount: number,
): boolean => {
  const limit = getSectorLimit(plan);
  return limit !== null && currentCount >= limit;
};

/**
 * Un pro peut-il créer un secteur custom (hors liste préconfigurée)?
 * Réservé aux plans Pro et Business.
 *
 * @param plan - Le plan tarifaire du pro
 * @returns true si le pro peut créer un secteur custom, false sinon
 */
export const canAddCustomSector = (plan: Plan): boolean => {
  return PLAN_LIMITS[plan].customSectorsAllowed;
};


/**
 * Un pro peut-il créer une question custom (hors liste préconfigurée)?
 * Réservé aux plans Pro et Business.
 *
 * @param plan - Le plan tarifaire du pro
 * @returns true si le pro peut créer une question custom, false sinon
 */
export const canAddCustomQuestion = (plan: Plan): boolean => {
  return PLAN_LIMITS[plan].customQuestionAllowed;
};