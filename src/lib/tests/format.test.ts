// src/lib/tests/format.test.ts
import { describe, expect, it } from 'vitest';
import { formatCountLabel, pluralize } from '@/lib/format';

describe('pluralize', () => {
  it('retourne le singulier à 0', () =>
    expect(pluralize(0, 'secteur')).toBe('secteur'));
  it('retourne le singulier à 1', () =>
    expect(pluralize(1, 'secteur')).toBe('secteur'));
  it('retourne le pluriel par défaut (+s) au-delà de 1', () =>
    expect(pluralize(2, 'secteur')).toBe('secteurs'));
  it('utilise le pluriel personnalisé si fourni', () =>
    expect(pluralize(2, 'cheval', 'chevaux')).toBe('chevaux'));
});

describe('formatCountLabel', () => {
  it('combine la quantité et le libellé accordé', () =>
    expect(formatCountLabel(3, 'question')).toBe('3 questions'));
});
