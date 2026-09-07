// src/lib//tests/plans.test.ts

import { describe, expect, it } from 'vitest';
import {
  canAddCustomQuestion,
  canAddCustomSector,
  getSectorLimit,
  isSectorLimitReached,
} from '@/lib/plans';

describe('getSectorLimit', () => {
  it('retourne 1 pour le plan free', () => {
    expect(getSectorLimit('free')).toBe(1);
  });

  it('retourne 5 pour le plan pro', () => {
    expect(getSectorLimit('pro')).toBe(5);
  });

  it('retourne null (illimité) pour le plan business', () => {
    expect(getSectorLimit('business')).toBeNull();
  });
});

describe('isSectorLimitReached', () => {
  // Plan Free — limite = 1
  it('plan free : false à 0 secteur', () => {
    expect(isSectorLimitReached('free', 0)).toBe(false);
  });

  it('plan free : true à exactement 1 secteur (la limite)', () => {
    expect(isSectorLimitReached('free', 1)).toBe(true);
  });

  it('plan free : true au-delà de la limite', () => {
    expect(isSectorLimitReached('free', 2)).toBe(true);
  });

  // Plan Pro — limite = 5
  it('plan pro : false juste en dessous de la limite (4)', () => {
    expect(isSectorLimitReached('pro', 4)).toBe(false);
  });

  it('plan pro : true à exactement la limite (5)', () => {
    expect(isSectorLimitReached('pro', 5)).toBe(true);
  });

  // Plan Business — illimité
  it('plan business : toujours false, même avec un très grand nombre', () => {
    expect(isSectorLimitReached('business', 9999)).toBe(false);
  });

  it('plan business : false à 0 secteur', () => {
    expect(isSectorLimitReached('business', 0)).toBe(false);
  });

  // Règle metier critique: un secteur désactivé compte quand même
  it('compte les secteurs désactivés dans la limite (currentCount doit inclure actifs + inactifs)', () => {
    /**
     * Un pro Free avec 1 secteur désactivé a quand même atteint sa limite
     *  - ce test documente l'attente : c'est à l'appelant de passer le bon total,
     *    cette fonction ne fait aucune distinction actif/inactif.
     */
    const totalSectorsIncludingInactive = 1;
    expect(isSectorLimitReached('free', totalSectorsIncludingInactive)).toBe(
      true,
    );
  });
});

describe('canAddCustomSector', () => {
  it('plan free : false (secteurs custom non autorisés)', () => {
    expect(canAddCustomSector('free')).toBe(false);
  });

  it('plan pro : true', () => {
    expect(canAddCustomSector('pro')).toBe(true);
  });

  it('plan business : true', () => {
    expect(canAddCustomSector('business')).toBe(true);
  });
});

describe('canAddCustomQuestion', () => {
  it('plan free : false (questions custom non autorisées)', () => {
    expect(canAddCustomQuestion('free')).toBe(false);
  });

  it('plan pro : true', () => {
    expect(canAddCustomQuestion('pro')).toBe(true);
  });

  it('plan business : true', () => {
    expect(canAddCustomQuestion('business')).toBe(true);
  });
});
