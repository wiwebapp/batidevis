// src/lib/questions.ts

import type {
  MergedQuestion,
  PreconfiguredQuestion,
  ProQuestion,
  ProQuestionOverride,
  ReorderUpdate,
} from '@/types';

/**
 * Position effective d'une question préconfigurée : l'override du pro
 * prime sur la position par défaut du catalogue si elle existe.
 */
const getEffectivePosition = (question: PreconfiguredQuestion, override: ProQuestionOverride | undefined): number => {
  return override?.position_override ?? question.position;
}

/**
 * Fusionne les questions préconfigurées (avec leurs overrides) et les
 * questions custom d'un secteur en une seule liste trier par position
 * effective. Les questions masquées restent dans la liste (le dashboard
 * doit permettre de les démasquer) — c'est getVisibleQuestion() qui les 
 * filtre pour l'affichage côté client final.
 */
export const mergeAndSortQuestions = (
  preconfiguredQuestions: PreconfiguredQuestion[],
  overrides: ProQuestionOverride[],
  customQuestions: ProQuestion[]
): MergedQuestion[] => {
  const overrideByQuestionId = new Map(overrides.map((override) => [override.preconfigured_question_id, override]));

  const mergedPreconfigured: MergedQuestion[] = preconfiguredQuestions.map((question) => {
    const override = overrideByQuestionId.get(question.id);
    return {
      id: question.id,
      source: 'preconfigured',
      label: question.label,
      type: question.type,
      unit: question.unit,
      is_required: question.is_required,
      position: getEffectivePosition(question, override),
      is_hidden: override?.is_hidden ?? false,
    };
  });

  const mergedCustom: MergedQuestion[] = customQuestions.map((question) => ({
    id: question.id,
    source: 'custom',
    label: question.label,
    type: question.type,
    unit: question.unit,
    is_required: question.is_required,
    position: question.position,
    is_hidden: false, // Les questions custom ne peuvent pas être masquées
  }));

  return [...mergedPreconfigured, ...mergedCustom].sort((a, b) => a.position - b.position);
}

/**
 * Filtre les questions visibles côté client final (questionnaire [slug]/).
 * Les questions masquées par le pro n'apparaissent jamais dans le questionnaire final (tunnel client).
 */
export const getVisibleQuestions = (questions: MergedQuestion[]): MergedQuestion[] => {
  return questions.filter((question) => !question.is_hidden);
}

/**
 * Réordonne une liste de questions selon un nouvel ordre d'identifiants
 * (fourni par dnd-kit après un drag & drop). Pure : ne fait que réordonner
 * le tableau en mémoire, ne touche pas à la base de données. Pour persister
 */
export const reorderQuestions = (currentList: MergedQuestion[], newOrderIds: string[]): MergedQuestion[] => {
  const questionById = new Map(currentList.map((question) => [question.id, question]));

  return newOrderIds.map((id) => {
    const question = questionById.get(id);
    if (!question) {
      throw new Error(`Question introuvable pour l'ID: ${id}`);
    }
    return question;
  });
}

/**
 * Calcule les écritures en base nécessaires après un réordonnancement : 
 * seules les questions dont la position a réellement changé sont retournées
 * (évite d'écrire inutilement les questions déjà à la bonne place).
 * La nouvelle position = index dans la liste réordonnée.
 */
export const computeReorderUpdates = (reorderedList: MergedQuestion[]): ReorderUpdate[] => {
  return reorderedList.reduce<ReorderUpdate[]>((updates, question, index) => {
    if (question.position !== index) {
      updates.push({
        id: question.id,
        source: question.source,
        position: index,
      });
    }
    return updates;
  }, []);
}

/**
 * Une question préconfigurée ne peut jamais être éditée ni supprimée par
 * le pro — seul le masquage/réordonnancement est permis.
 */
export const isEditable = (question: MergedQuestion): boolean => question.source === 'custom';
export const isDeletable = (question: MergedQuestion): boolean => question.source === 'custom';