// src/lib/tests/questions.test.ts

import { describe, expect, it } from 'vitest';
import {
  computeReorderUpdates,
  getQuestionSourceLabel,
  getQuestionTypeLabel,
  getVisibleQuestions,
  isChoiceType,
  isDeletable,
  isEditable,
  mergeAndSortQuestions,
  reorderQuestions,
} from '@/lib/questions';
import type {
  MergedQuestion,
  PreconfiguredQuestion,
  ProQuestion,
  ProQuestionOverride,
} from '@/types';

// Helpers de fixtures minimales — seuls les champs utilisés par la logique sont fournis
const preconfiguredQuestion = (
  overrides: Partial<PreconfiguredQuestion> = {},
): PreconfiguredQuestion => ({
  id: 'pq-1',
  preconfigured_sector_id: 'sector-1',
  label: "Quel est l'état des murs ?",
  type: 'single_choice',
  unit: null,
  is_required: true,
  is_hidden_by_default: false,
  position: 0,
  pricing_type: 'none',
  amount: null,
  unit_label: null,
  created_at: '2026-01-01T00:00:00Z',
  ...overrides,
});

const customQuestion = (overrides: Partial<ProQuestion> = {}): ProQuestion => ({
  id: 'cq-1',
  pro_sector_id: 'pro-sector-1',
  label: 'Question custom',
  type: 'text',
  unit: null,
  is_required: false,
  position: 0,
  pricing_type: 'none',
  amount: null,
  unit_label: null,
  created_at: '2026-01-01T00:00:00Z',
  ...overrides,
});

const override = (
  overrides: Partial<ProQuestionOverride> = {},
): ProQuestionOverride => ({
  id: 'ov-1',
  profile_id: 'profile-1',
  preconfigured_question_id: 'pq-1',
  is_hidden: false,
  position_override: null,
  ...overrides,
});

describe('mergeAndSortQuestions', () => {
  it('trie une préconfigurée et une custom par position, sans override', () => {
    const result = mergeAndSortQuestions(
      [preconfiguredQuestion({ id: 'pq-1', position: 1 })],
      [],
      [customQuestion({ id: 'cq-1', position: 0 })],
    );

    expect(result.map((q) => q.id)).toEqual(['cq-1', 'pq-1']);
  });

  it('utilise position_override quand il existe, plutôt que la position de base', () => {
    const result = mergeAndSortQuestions(
      [preconfiguredQuestion({ id: 'pq-1', position: 5 })],
      [override({ preconfigured_question_id: 'pq-1', position_override: 0 })],
      [customQuestion({ id: 'cq-1', position: 1 })],
    );

    expect(result.map((q) => q.id)).toEqual(['pq-1', 'cq-1']);
    expect(result[0].position).toBe(0);
  });

  it("reporte is_hidden depuis l'override", () => {
    const result = mergeAndSortQuestions(
      [preconfiguredQuestion({ id: 'pq-1' })],
      [override({ preconfigured_question_id: 'pq-1', is_hidden: true })],
      [],
    );

    expect(result[0].is_hidden).toBe(true);
  });

  it('une préconfigurée sans override a is_hidden = false par défaut', () => {
    const result = mergeAndSortQuestions(
      [preconfiguredQuestion({ id: 'pq-1' })],
      [],
      [],
    );
    expect(result[0].is_hidden).toBe(false);
  });

  it('une question custom a toujours is_hidden = false', () => {
    const result = mergeAndSortQuestions(
      [],
      [],
      [customQuestion({ id: 'cq-1' })],
    );
    expect(result[0].is_hidden).toBe(false);
  });

  it('retourne un tableau vide sans questions', () => {
    expect(mergeAndSortQuestions([], [], [])).toEqual([]);
  });
});

describe('getVisibleQuestions', () => {
  it('exclut les questions masquées', () => {
    const questions: MergedQuestion[] = [
      {
        id: '1',
        source: 'preconfigured',
        label: 'A',
        type: 'text',
        unit: null,
        is_required: true,
        position: 0,
        is_hidden: true,
      },
      {
        id: '2',
        source: 'custom',
        label: 'B',
        type: 'text',
        unit: null,
        is_required: true,
        position: 1,
        is_hidden: false,
      },
    ];

    expect(getVisibleQuestions(questions).map((q) => q.id)).toEqual(['2']);
  });
});

describe('reorderQuestions', () => {
  const questions: MergedQuestion[] = [
    {
      id: '1',
      source: 'custom',
      label: 'A',
      type: 'text',
      unit: null,
      is_required: true,
      position: 0,
      is_hidden: false,
    },
    {
      id: '2',
      source: 'preconfigured',
      label: 'B',
      type: 'text',
      unit: null,
      is_required: true,
      position: 1,
      is_hidden: false,
    },
  ];

  it("réordonne selon le nouvel ordre d'ids", () => {
    const result = reorderQuestions(questions, ['2', '1']);
    expect(result.map((q) => q.id)).toEqual(['2', '1']);
  });

  it('lève une erreur si un id est introuvable', () => {
    expect(() => reorderQuestions(questions, ['inconnu'])).toThrow();
  });
});

describe('computeReorderUpdates', () => {
  it('ne retourne que les questions dont la position a changé', () => {
    const reordered: MergedQuestion[] = [
      {
        id: '2',
        source: 'preconfigured',
        label: 'B',
        type: 'text',
        unit: null,
        is_required: true,
        position: 1,
        is_hidden: false,
      },
      {
        id: '1',
        source: 'custom',
        label: 'A',
        type: 'text',
        unit: null,
        is_required: true,
        position: 0,
        is_hidden: false,
      },
    ];

    // '2' passe de position 1 -> index 0 (changé), '1' passe de 0 -> index 1 (changé)
    const updates = computeReorderUpdates(reordered);

    expect(updates).toEqual([
      { id: '2', source: 'preconfigured', position: 0 },
      { id: '1', source: 'custom', position: 1 },
    ]);
  });

  it("ne retourne rien si l'ordre n'a pas changé", () => {
    const unchanged: MergedQuestion[] = [
      {
        id: '1',
        source: 'custom',
        label: 'A',
        type: 'text',
        unit: null,
        is_required: true,
        position: 0,
        is_hidden: false,
      },
      {
        id: '2',
        source: 'preconfigured',
        label: 'B',
        type: 'text',
        unit: null,
        is_required: true,
        position: 1,
        is_hidden: false,
      },
    ];

    expect(computeReorderUpdates(unchanged)).toEqual([]);
  });
});

describe('isEditable / isDeletable', () => {
  const preconfigured: MergedQuestion = {
    id: '1',
    source: 'preconfigured',
    label: 'A',
    type: 'text',
    unit: null,
    is_required: true,
    position: 0,
    is_hidden: false,
  };
  const custom: MergedQuestion = {
    id: '2',
    source: 'custom',
    label: 'B',
    type: 'text',
    unit: null,
    is_required: true,
    position: 0,
    is_hidden: false,
  };

  it("une préconfigurée n'est ni éditable ni supprimable", () => {
    expect(isEditable(preconfigured)).toBe(false);
    expect(isDeletable(preconfigured)).toBe(false);
  });

  it('une custom est éditable et supprimable', () => {
    expect(isEditable(custom)).toBe(true);
    expect(isDeletable(custom)).toBe(true);
  });
});

describe('getQuestionTypeLabel', () => {
  it('retourne le libellé français pour chaque type connu', () => {
    expect(getQuestionTypeLabel('text')).toBe('Texte libre');
    expect(getQuestionTypeLabel('number')).toBe('Nombre');
    expect(getQuestionTypeLabel('single_choice')).toBe('Choix unique');
    expect(getQuestionTypeLabel('multi_choice')).toBe('Choix multiple');
    expect(getQuestionTypeLabel('single_visual')).toBe('Cartes visuelles (unique)');
    expect(getQuestionTypeLabel('multi_visual')).toBe('Cartes visuelles (multiple)');
    expect(getQuestionTypeLabel('counter')).toBe('Compteur');
  });
});

describe('isChoiceType', () => {
  it('retourne true pour les types de question qui nécessitent des options de réponse', () => {
    expect(isChoiceType('single_choice')).toBe(true);
    expect(isChoiceType('multi_choice')).toBe(true);
    expect(isChoiceType('single_visual')).toBe(true);
    expect(isChoiceType('multi_visual')).toBe(true);
  });

  it('retourne false pour les types de question qui ne nécessitent pas d options de réponse', () => {
    expect(isChoiceType('text')).toBe(false);
    expect(isChoiceType('number')).toBe(false);
    expect(isChoiceType('counter')).toBe(false);
  });
});

describe('getQuestionSourceLabel', () => {
  it('retourne le libellé français correspondant à la provenance de la question', () => {
    expect(getQuestionSourceLabel('custom')).toBe('Personnalisée');
    expect(getQuestionSourceLabel('preconfigured')).toBe('Standard');
  });
});
