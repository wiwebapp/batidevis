// src/lib/questions.ts

import type {
  MergedQuestion,
  PreconfiguredQuestion,
  ProQuestion,
  ProQuestionOverride,
  QuestionSource,
  QuestionType,
  ReorderUpdate,
} from '@/types';

/**
 * Position effective d'une question préconfigurée : l'override du pro
 * prime sur la position par défaut du catalogue si elle existe.
 * 
 * @param question - La question préconfigurée
 * @param override - L'override éventuel du pro
 * @returns La position effective de la question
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
 * 
 * @param preconfiguredQuestions - Les questions préconfigurées du secteur
 * @param overrides - Les overrides du pro pour ces questions
 * @param customQuestions - Les questions custom du pro pour ce secteur
 * @returns La liste fusionnée et triée de toutes les questions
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
 * Les questions masquées par le pro n'apparaissent jamais dans le questionnaire 
 * final (tunnel client).
 * 
 * @param questions - La liste complète des questions (préconfigurées + custom)
 * @returns La liste filtrée des questions visibles
 */
export const getVisibleQuestions = (questions: MergedQuestion[]): MergedQuestion[] => {
  return questions.filter((question) => !question.is_hidden);
}

/**
 * Réordonne une liste de questions selon un nouvel ordre d'identifiants
 * (fourni par dnd-kit après un drag & drop). Pure : ne fait que réordonner
 * le tableau en mémoire, ne touche pas à la base de données. Pour persister
 * 
 * @param currentList - La liste actuelle des questions
 * @param newOrderIds - Les IDs des questions dans le nouvel ordre
 * @returns La liste réordonnée des questions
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
 * 
 * @param reorderedList - La liste réordonnée des questions
 * @returns La liste des mises à jour de position à persister en base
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
 * 
 * @param question - La question à tester
 * @returns true si la question est éditable, false sinon
 * 
 * @param question - La question à tester
 * @returns true si la question est supprimable, false sinon
 */
export const isEditable = (question: MergedQuestion): boolean => question.source === 'custom';
export const isDeletable = (question: MergedQuestion): boolean => question.source === 'custom';

/**
 * Libellé français des types de question, pour affichage (badges
 * dropdown de la modale). Centralisé ici pour rester la source unique,
 * réutilisée par QuestionRow et Add Question Modal.
 */
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  text: 'Texte libre',
  number: 'Nombre',
  single_choice: 'Choix unique',
  multi_choice: 'Choix multiple',
  single_visual: 'Cartes visuelles (unique)',
  multi_visual: 'Cartes visuelles (multiple)',
  counter: 'Compteur',
}

/**
 * Retourne le libellé français correspondant au type de question
 * @param type - Le type de question 
 * @returns Le libellé français correspondant au type de question
 */
export const getQuestionTypeLabel = (type: QuestionType): string => QUESTION_TYPE_LABELS[type];

/**
 * Types de question nécessitant une liste d'options de réponse.
 */
export const CHOICE_TYPES: QuestionType[] = [
  'single_choice',
  'multi_choice',
  'single_visual',
  'multi_visual'
]

/**
 * Vérifie si un type de question nécessite une liste d'options de réponse.
 * @param type - Le type de question
 * @returns true si le type de question nécessite une liste d'options, false sinon
 */
export const isChoiceType = (type: QuestionType): boolean => CHOICE_TYPES.includes(type);

/**
 * Libellés français affichés selon la provenance de la question.
 * Les valeurs `preconfigured` et `custom` correspondent aux valeurs internes
 * utilisées dans le code et en base de données.
 */
export const QUESTION_SOURCE_LABELS: Record<QuestionSource, string> = {
  preconfigured: 'Standard',
  custom: 'Personnalisée',
};

/**
 * Retourne le libellé français correspondant à la provenance d'une question.
 * @param source - La provenance interne de la question.
 * @returns Le libellé français à afficher à l'utilisateur.
 */
export const getQuestionSourceLabel = (source: QuestionSource): string =>
  QUESTION_SOURCE_LABELS[source];