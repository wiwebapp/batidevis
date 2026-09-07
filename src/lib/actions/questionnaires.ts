// src/lib/actions/questionnaires.ts

'use server';

import { canAddCustomQuestion } from '@/lib/plans';
import { CHOICE_TYPES, mergeAndSortQuestions } from '@/lib/questions';
import { revalidateDashboardPage } from '@/lib/revalidate-dashboard';
import { getAuthenticatedProfile } from '@/lib/supabase/authenticated-profile';
import {
  ActionResult,
  CustomQuestionInput,
  ProQuestionOption,
  ReorderUpdate,
} from '@/types';
import type { SupabaseClient } from '@supabase/supabase-js';

const MAX_LABEL_LENGTH = 200;
const MIN_OPTIONS_REQUIRED = 2;

/**
 * Vérifie qu'on pro_sector appartient bien à l'utilisateur connecté.
 * Retourne le secteur (avec preconfigured_sector_id, utile pour
 * calculer la position suivante) ou null si non trouvé/non autorisé.
 *
 * @param supabase: SupabaseClient, userId: string, proSectorId: string
 * @returns Promise<{ id: string, preconfigured_sector_id: string | null } | null>
 */
const verifySectorOwnership = async (
  supabase: SupabaseClient,
  userId: string,
  proSectorId: string,
) => {
  const { data } = await supabase
    .from('pro_sectors')
    .select('id, preconfigured_sector_id')
    .eq('id', proSectorId)
    .eq('profile_id', userId)
    .maybeSingle();

  return data;
};

/**
 * Vérifie qu'une question custom appartient bien à l'utilisateur connecté,
 * via jointure pro_questions -> pro_sectors (pro_questions n'a pas de
 * profile_id direct). Retourne la question ou null.
 *
 * @param supabase: SupabaseClient, userId: string, questionId: string
 * @returns Promise<{ id: string, pro_sector_id: string } | null>
 */
const verifyCustomQuestionOwnership = async (
  supabase: SupabaseClient,
  userId: string,
  questionId: string,
) => {
  const { data } = await supabase
    .from('pro_questions')
    .select('id, pro_sector_id, pro_sectors!inner(profile_id)')
    .eq('id', questionId)
    .eq('pro_sectors.profile_id', userId)
    .maybeSingle();

  return data;
};

/**
 * Calcule la position d'insertion d'une nouvelle question custom : la fin
 * de la liste fusionnée (préconfigurées + custom) de ce secteur, pas juste
 * la fin des custom seules — pour qu'elle apparaisse bien en dernier dans
 * le dashboard dès sa création, avant tout drag & drop.
 *
 * @param supabase: SupabaseClient, proSectorId: string, preconfiguredSectorId: string | null, userId: string
 * @returns Promise<number>
 */
const getNextQuestionPosition = async (
  supabase: SupabaseClient,
  proSectorId: string,
  preconfiguredSectorId: string | null,
  userId: string,
): Promise<number> => {
  const [preconfiguredResult, overrideResult, customResult] = await Promise.all(
    [
      preconfiguredSectorId
        ? supabase
            .from('preconfigured_questions')
            .select('*')
            .eq('preconfigured_sector_id', preconfiguredSectorId)
        : Promise.resolve({ data: [] }),
      supabase
        .from('pro_question_overrides')
        .select('*')
        .eq('profile_id', userId),
      supabase
        .from('pro_questions')
        .select('*')
        .eq('pro_sector_id', proSectorId),
    ],
  );

  const merged = mergeAndSortQuestions(
    preconfiguredResult.data ?? [],
    overrideResult.data ?? [],
    customResult.data ?? [],
  );

  return merged.length > 0 ? merged[merged.length - 1].position + 1 : 0;
};

/**
 * Valide les champs communs d'une question custom (label, options si type
 * à choix). Retourne un message d'erreur ou null si valide.
 *
 * @param input: CustomQuestionInput
 * @return string | null
 */
const validateQuestionInput = (input: CustomQuestionInput): string | null => {
  const trimmedLabel = input.label.trim();

  if (!trimmedLabel) return "L'intitulé de la question est requis";
  if (trimmedLabel.length > MAX_LABEL_LENGTH)
    return `L'intitulé est trop long (${MAX_LABEL_LENGTH} caractères max).`;

  if (CHOICE_TYPES.includes(input.type)) {
    const options = input.options ?? [];
    const validOptions = options.filter(
      (option) => option.label.trim().length > 0,
    );
    if (validOptions.length < MIN_OPTIONS_REQUIRED) {
      return `Ce type de question nécessite au moins ${MIN_OPTIONS_REQUIRED} options.`;
    }
  }

  return null;
};

/**
 * Masque ou démasque une question préconfigurée pour ce pro uniquement.
 * Upsert sur pro_question_overrides — on ne touche pas position_override
 * ici (non inclus dans le payload) pour ne pas écraser un réordonnancement
 * déjà effectué par le pro.
 *
 * @param preconfiguredQuestionId: string, isHidden: boolean
 * @returns { success: boolean, error?: string }
 */
export async function toggleQuestionHidden(
  preconfiguredQuestionId: string,
  isHidden: boolean,
): Promise<ActionResult> {
  const { supabase, user, message } = await getAuthenticatedProfile();
  if (!user) return { success: false, error: message };

  const { error } = await supabase.from('pro_question_overrides').upsert(
    {
      profile_id: user.id,
      preconfigured_question_id: preconfiguredQuestionId,
      is_hidden: isHidden,
    },
    { onConflict: 'profile_id,preconfigured_question_id' },
  );

  if (error) {
    console.error('[toggleQuestionHidden]', error);
    return {
      success: false,
      error: 'Erreur lors de la mise à jour de la question.',
    };
  }

  await revalidateDashboardPage('questionnaires');
  return { success: true };
}

/**
 * Applique un réordonnancement (issu de computeReorderUpdates côté client)
 * en base: pro_question_overrides.position_override pour les préconfigurées,
 * pro_questions.position pour les custom.
 *
 * @param updates: ReorderUpdate[]
 * @returns { success: boolean, error?: string }
 */
export async function reorderQuestions(
  updates: ReorderUpdate[],
): Promise<ActionResult> {
  const { supabase, user, message } = await getAuthenticatedProfile();
  if (!user) return { success: false, error: message };

  if (updates.length === 0) return { success: true };

  const preconfiguredUpdates = updates.filter(
    (update) => update.source === 'preconfigured',
  );
  const customUpdates = updates.filter((update) => update.source === 'custom');

  // Défense en profondeur: vérifie que toutes les questions custom à
  // réordonner appartiennent bien à ce pro avant d'écrire quoi que ce soit,
  // sinon on ne fait rien.
  if (customUpdates.length > 0) {
    const { data: ownedQuestions } = await supabase
      .from('pro_questions')
      .select('id, pro_sectors!inner(profile_id)')
      .in(
        'id',
        customUpdates.map((update) => update.id),
      )
      .eq('pro_sectors.profile_id', user.id);

    if ((ownedQuestions?.length ?? 0) !== customUpdates.length) {
      return {
        success: false,
        error: 'Une ou plusieurs questions sont introuvables.',
      };
    }
  }

  const results = await Promise.all([
    ...preconfiguredUpdates.map((update) =>
      supabase.from('pro_question_overrides').upsert(
        {
          profile_id: user.id,
          preconfigured_question_id: update.id,
          position_override: update.position,
        },
        { onConflict: 'profile_id,preconfigured_question_id' },
      ),
    ),
    ...customUpdates.map((update) =>
      supabase
        .from('pro_questions')
        .update({ position: update.position })
        .eq('id', update.id),
    ),
  ]);

  const hasError = results.some((result) => result.error);
  if (hasError) {
    console.error(
      '[reorderQuestions]',
      results.filter((result) => result.error).map((result) => result.error),
    );
    return {
      success: false,
      error: 'Erreur lors du réordonnancement des questions.',
    };
  }

  await revalidateDashboardPage('questionnaires');
  return { success: true };
}

/**
 * Crée une question (+ ses options si type à choix). Réservé aux
 * plans autorisant les questions custom (règle métier déjà dans plans.ts).
 *
 * @param proSectorId: string, input: CustomQuestionInput
 * @returns { success: boolean, error?: string }
 */
export async function addCustomQuestion(
  proSectorId: string,
  input: CustomQuestionInput,
): Promise<ActionResult> {
  const { supabase, user, plan, message } = await getAuthenticatedProfile();
  if (!user || !plan) return { success: false, error: message };

  if (!canAddCustomQuestion(plan)) {
    return {
      success: false,
      error:
        'Les questions personnalisées sont réservées aux plans Pro et Business.',
    };
  }

  const validationError = validateQuestionInput(input);
  if (validationError) return { success: false, error: validationError };

  const sector = await verifySectorOwnership(supabase, user.id, proSectorId);
  if (!sector) return { success: false, error: 'Secteur introuvable.' };

  const position = await getNextQuestionPosition(
    supabase,
    proSectorId,
    sector.preconfigured_sector_id,
    user.id,
  );

  const { data: question, error } = await supabase
    .from('pro_questions')
    .insert({
      pro_sector_id: proSectorId,
      label: input.label.trim(),
      type: input.type,
      unit: input.unit,
      is_required: input.is_required,
      position,
    })
    .select('id')
    .single();

  if (error || !question) {
    console.error('[addCustomQuestion]', error);
    return { success: false, error: "Erreur lors de l'ajout de la question." };
  }

  if (CHOICE_TYPES.includes(input.type) && input.options) {
    const validOptions = input.options.filter(
      (option) => option.label.trim().length > 0,
    );
    const { error: optionsError } = await supabase
      .from('pro_question_options')
      .insert(
        validOptions.map((option, index) => ({
          question_id: question.id,
          label: option.label.trim(),
          image_url: null, // TODO: upload d'image différé, pas encore implémenté côté UI
          position: index,
        })),
      );

    if (optionsError) {
      console.error('[addCustomQuestion:options]', optionsError);
      // La question existe déjà en base sans options — on informe plutôt
      // que de la supprimer silencieusement; le pro peut la modifier ensuite.
      return {
        success: false,
        error:
          "La question a été créée mais les options n'ont pas pu être enregistrées.",
      };
    }
  }

  await revalidateDashboardPage('questionnaires');
  return { success: true };
}

/**
 * Modifie une question custom existante. Les options sont remplacées
 * intégralement (stratégie simple pour le MVP: supprimer puis réinsérer,
 * plutôt qu'un diff fin) — acceptable tant que le volume d'options reste
 * faible et qu'aucune donnée de devis n'y est encore rattachée en amont
 * de la génération (les quote_answers_options référencent l'option_id au
 * moment du devis, pas de résolution différée).
 *
 * @param questionId: string, input: CustomQuestionInput
 * @returns { success: boolean, error?: string }
 */
export async function updateCustomQuestion(
  questionId: string,
  input: CustomQuestionInput,
): Promise<ActionResult> {
  const { supabase, user, message } = await getAuthenticatedProfile();
  if (!user) return { success: false, error: message };

  const validationError = validateQuestionInput(input);
  if (validationError) return { success: false, error: validationError };

  const question = await verifyCustomQuestionOwnership(
    supabase,
    user.id,
    questionId,
  );
  if (!question) return { success: false, error: 'Question introuvable.' };

  const { error } = await supabase
    .from('pro_questions')
    .update({
      label: input.label.trim(),
      type: input.type,
      unit: input.unit,
      is_required: input.is_required,
    })
    .eq('id', questionId);

  if (error) {
    console.error('[updateCustomQuestion]', error);
    return {
      success: false,
      error: 'Erreur lors de la modification de la question.',
    };
  }

  // Remplacement intégral des options : simple pour le MVP.
  const { error: deleteError } = await supabase
    .from('pro_question_options')
    .delete()
    .eq('question_id', questionId);

  if (deleteError) {
    console.error('[updateCustomQuestion:deleteOptions]', deleteError);
    return {
      success: false,
      error: 'Erreur lors de la mise à jour des options.',
    };
  }

  if (CHOICE_TYPES.includes(input.type) && input.options) {
    const validOptions = input.options.filter(
      (option) => option.label.trim().length > 0,
    );
    const { error: optionsError } = await supabase
      .from('pro_question_options')
      .insert(
        validOptions.map((option, index) => ({
          question_id: questionId,
          label: option.label.trim(),
          image_url: null, // TODO: upload d'image différé, pas encore implémenté côté UI
          position: index,
        })),
      );

    if (optionsError) {
      console.error('[updateCustomQuestion:options]', optionsError);
      return {
        success: false,
        error: 'Erreur lors de la mise à jour des options.',
      };
    }
  }

  await revalidateDashboardPage('questionnaires');
  return { success: true };
}

/**
 * Supprime définitivement une question custom (options en cascade via
 * ON DELETE CASCADE). Confirmation gérée côté client (modale).
 *
 * @param questionId: string
 * @returns { success: boolean, error?: string }
 */
export async function deleteCustomQuestion(
  questionId: string,
): Promise<ActionResult> {
  const { supabase, user, message } = await getAuthenticatedProfile();
  if (!user) return { success: false, error: message };

  const question = await verifyCustomQuestionOwnership(
    supabase,
    user.id,
    questionId,
  );
  if (!question) return { success: false, error: 'Question introuvable.' };

  const { error } = await supabase
    .from('pro_questions')
    .delete()
    .eq('id', questionId);

  if (error) {
    console.error('[deleteCustomQuestion]', error);
    return {
      success: false,
      error: 'Erreur lors de la suppression de la question.',
    };
  }

  await revalidateDashboardPage('questionnaires');
  return { success: true };
}

/**
 * Récupère les options d'une question custom, pour pré-remplir le builder
 * d'options en mode édition. Pas de mutation ici (simple lecture), mais on
 * garde la vérification d'ownership par cohérence.
 *
 * @param questionId
 * @returns { success: boolean, options?: ProQuestionOption[], error?: string }
 */
export async function getCustomQuestionOptions(
  questionId: string,
): Promise<
  | { success: true; options: ProQuestionOption[] }
  | { success: false; error: string }
> {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!user) return { success: false, error: 'Vous devez être connecté.' };

  const question = await verifyCustomQuestionOwnership(
    supabase,
    user.id,
    questionId,
  );
  if (!question) return { success: false, error: 'Question introuvable.' };

  const { data, error } = await supabase
    .from('pro_question_options')
    .select('*')
    .eq('question_id', questionId)
    .order('position', { ascending: true });

  if (error) {
    console.error('[getCustomQuestionOptions]', error);
    return { success: false, error: 'Erreur lors du chargement des options.' };
  }

  return { success: true, options: data ?? [] };
}
