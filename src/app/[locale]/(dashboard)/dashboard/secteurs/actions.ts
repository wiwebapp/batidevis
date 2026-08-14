// src/app/[locale]/(dashboard)/dashboard/secteurs/actions.ts
'use server';

import { canAddCustomSector, isSectorLimitReached } from '@/lib/plans';
import { createClient } from '@/lib/supabase/server';
import type { ActionResult, Plan } from '@/types';
import { getLocale } from 'next-intl/server';
import { revalidatePath } from 'next/cache';

const MAX_CUSTOM_SECTOR_NAME_LENGTH = 100;

/**
 * Récupère l'utilisateur connecté et son plan.
 * Centralisé ici pour éviter de dupliquer la vérification d'auth
 * dans chacune des actions ci-dessous
 */
const getAuthenticatedProfile = async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabase,
      user: null,
      plan: null,
      message: 'Vous devez être connecté.',
    };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single();

  return {
    supabase,
    user,
    plan: (profile?.plan ?? 'free') as Plan,
    message: null,
  };
};

/**
 * Revalide la page secteurs après une mutation.
 * Le chemin doit inclure le préfixe de locale (ex: /fr/dashboard/secteurs)
 * pour que le cache Next.js soit correctement invalidé.
 */
const revalidateSectorsPage = async () => {
  const locale = await getLocale();
  revalidatePath(`/${locale}/dashboard/secteurs`);
};

/**
 * Ajoute un secteur préconfiguré (Peinture, Maçonnerie...) à la liste du pro
 * Verifie la limite de plan avant insertion (règle métier : les secteurs
 * désactivés comptent aussi, donc on compte le total sans filtrer is_active)
 */
export async function addPreconfiguredSector(
  preconfiguredSectorId: string,
): Promise<ActionResult> {
  const { supabase, user, plan, message } = await getAuthenticatedProfile();
  if (!user || !plan) {
    return { success: false, error: message };
  }

  const { count } = await supabase
    .from('pro_sectors')
    .select('id', { count: 'exact', head: true })
    .eq('profile_id', user.id);

  if (isSectorLimitReached(plan, count ?? 0)) {
    return {
      success: false,
      error: 'Limite de secteurs atteint pour votre plan actuel.',
    };
  }

  const { data: existing } = await supabase
    .from('pro_sectors')
    .select('id')
    .eq('profile_id', user.id)
    .eq('preconfigured_sector_id', preconfiguredSectorId)
    .maybeSingle();

  console.log('DATA for EXISTING: ', existing);

  if (existing) {
    return { success: false, error: 'Ce secteur a déjà été ajouté' };
  }

  const { error } = await supabase.from('pro_sectors').insert({
    profile_id: user.id,
    preconfigured_sector_id: preconfiguredSectorId,
    position: count ?? 0,
  });

  if (error) {
    console.error('[addPreconfiguredSector]', error);
    return { success: false, error: "Erreur lors de l'ajout du secteur." };
  }

  await revalidateSectorsPage();
  return { success: true };
}

/**
 * Ajoute un secteur personnalisé (réservé Pro/Business)
 */
export async function addCustomSector(name: string): Promise<ActionResult> {
  const { supabase, user, plan, message } = await getAuthenticatedProfile();
  if (!user || !plan) {
    return { success: false, error: message };
  }

  if (!canAddCustomSector(plan)) {
    return {
      success: false,
      error:
        'Les secteurs personnalisés sont réservés aux plans Pro et Business',
    };
  }

  const trimmedName = name.trim();
  if (!trimmedName) {
    return { success: false, error: 'Le nom du secteur est requis.' };
  }
  if (trimmedName.length > MAX_CUSTOM_SECTOR_NAME_LENGTH) {
    return {
      success: false,
      error: `Le nom du secteur est trop long (${MAX_CUSTOM_SECTOR_NAME_LENGTH} caractères max)`,
    };
  }

  const { count } = await supabase
    .from('pro_sectors')
    .select('id', { count: 'exact', head: true })
    .eq('profile_id', user.id);

  if (isSectorLimitReached(plan, count ?? 0)) {
    return {
      success: false,
      error: 'Limite de secteurs atteinte pour votre plan actuel.',
    };
  }

  const { error } = await supabase.from('pro_sectors').insert({
    profile_id: user.id,
    custom_sector_name: trimmedName,
    position: count ?? 0,
  });

  if (error) {
    console.log('[addCustomSector]', error);
    return { success: false, error: "Erreur lors de l'ajout du secteur." };
  }

  await revalidateSectorsPage();
  return { success: true };
}

/**
 * Active ou désactive un secteur existant.
 * Rappel règle métier :
 *  - Un secteur désactivé n'apparaît plus sur la page client [slug]
 *  - Un secteur désactivé compte toujours dans la limite
 *    du plan — seule la suppression (deleteSector) libère une place
 */
export async function toggleSectorActive(
  sectorId: string,
  isActive: boolean,
): Promise<ActionResult> {
  const { supabase, user, message } = await getAuthenticatedProfile();
  if (!user) {
    return { success: false, error: message };
  }

  const { error } = await supabase
    .from('pro_sectors')
    .update({ is_active: isActive })
    .eq('id', sectorId)
    .eq('profile_id', user.id); // défense en profondeur, en plus du RLS

  if (error) {
    console.error('[toggleSectorActive]', error);
    return {
      success: false,
      error: 'Erreur lors de la mise à jour du secteur.',
    };
  }

  await revalidateSectorsPage();
  return { success: true };
}

/**
 * Renomma un secteur personnalisé. Réservé aux secteurs custom —
 * un secteur préconfiguré n'a pas de nom modifiable par le pro
 * (le nom vient du catalogue partagé entre tous les pros).
 *
 * @param sectorId: string, newName: string
 * @returns { success: boolean, error?: string}
 */
export async function renameCustomSector(
  sectorId: string,
  newName: string,
): Promise<ActionResult> {
  const { supabase, user, message } = await getAuthenticatedProfile();
  if (!user) {
    return { success: false, error: message };
  }

  const trimmedName = newName.trim();
  if (!trimmedName) {
    return {
      success: false,
      error: 'Le nom du secteur est requis.',
    };
  }
  if (trimmedName.length > MAX_CUSTOM_SECTOR_NAME_LENGTH) {
    return {
      success: false,
      error: `Le nom du secteur est trop long (${MAX_CUSTOM_SECTOR_NAME_LENGTH} caractères max).`,
    };
  }

  // On renomme que si le secteur est bien custom (pas de preconfigured_sector_id) —
  // filtre de sécurité en plus de ce que gère déjà la RLS.
  const { error } = await supabase
    .from('pro_sectors')
    .update({ custom_sector_name: trimmedName })
    .eq('id', sectorId)
    .eq('profile_id', user.id)
    .is('preconfigured_sector_id', null);

  if (error) {
    console.error('[renameCustomSector]', error);
    return { success: false, error: 'Erreur lors du renommage de ce secteur.' };
  }

  await revalidateSectorsPage();
  return { success: true };
}

/**
 * Supprime définitivement un secteur (et en cascade: questions, options,
 * tarifs associés via ON DELETE CASCADE du schema côté DB). Seule action qui
 * libère une place dans la limite du plan.
 * Confirmation gérée côté client (modale).
 * @param sectorId: string
 * @returns { success: boolean }
 */
export async function deleteSector(sectorId: string): Promise<ActionResult> {
  const { supabase, user, message } = await getAuthenticatedProfile();
  if (!user) {
    return { success: false, error: message };
  }

  const { error } = await supabase
    .from('pro_sectors')
    .delete()
    .eq('id', sectorId)
    .eq('profile_id', user.id); // Défense en profondeur, en plus du RLS

  if (error) {
    console.error('[deleteSector]', error);
    return {
      success: false,
      error: 'Une erreur est survenue lors de la suppression du secteur.',
    };
  }

  await revalidateSectorsPage();
  return { success: true };
}
