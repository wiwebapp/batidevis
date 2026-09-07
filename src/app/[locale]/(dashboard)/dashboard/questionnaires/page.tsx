// src/app/[locale]/(dashboard)/dashboard/questionnaires/page.tsx

import { redirect } from '@/i18n/navigation';
import { getQuestionTypeLabel, mergeAndSortQuestions } from '@/lib/questions';
import { getAuthenticatedProfile } from '@/lib/supabase/authenticated-profile';
import type {
  PreconfiguredQuestion,
  ProQuestion,
  ProQuestionOverride,
  ProSectorListRow,
} from '@/types';

import { EmptyState } from '@/components/dashboard/shared/EmptyState';
import { ListChecks } from 'lucide-react';
import { QuestionnairesPageContent } from './QuestionnairesPageContent';

interface QuestionnairesPageProps {
  searchParams: Promise<{ sector?: string }>;
}

/**
 * Forme brute retournée par Supabase pour la jointure pro_sectors ->
 * preconfigured_sectors, avant normalisation. Le client n'étant pas typé
 * avec le générique Database (pas de types générés via la CLI Supabase),
 * TypeScript ne peut pas déduire la cardinalité de la relation — on la
 * modélise donc explicitement ici (objet OU tableau selon ce que
 * PostgREST peut renvoyer) et on normalise juste après.
 */
interface RawProSectorRow {
  id: string;
  custom_sector_name: string | null;
  is_active: boolean;
  position: number;
  preconfigured_sector_id: string | null;
  preconfigured_sectors: { name: string } | { name: string }[] | null;
}

const normalizeSectorRow = (row: RawProSectorRow): ProSectorListRow => ({
  id: row.id,
  custom_sector_name: row.custom_sector_name,
  is_active: row.is_active,
  position: row.position,
  preconfigured_sector_id: row.preconfigured_sector_id,
  preconfigured_sectors: Array.isArray(row.preconfigured_sectors)
    ? (row.preconfigured_sectors[0] ?? null)
    : row.preconfigured_sectors,
});

export default async function QuestionnairesPage({
  searchParams,
}: QuestionnairesPageProps) {
  const { supabase, user, plan } = await getAuthenticatedProfile();
  if (!user) {
    redirect({ href: '/login', locale: 'fr' });
    return null;
  }

  const { sector: sectorIdParam } = await searchParams;

  const { data: proSectorsData } = await supabase
    .from('pro_sectors')
    .select(
      'id, custom_sector_name, is_active, position, preconfigured_sector_id, preconfigured_sectors(name)',
    )
    .eq('profile_id', user.id)
    .order('position', { ascending: true });

  const sectors = ((proSectorsData ?? []) as RawProSectorRow[]).map(
    normalizeSectorRow,
  );

  if (sectors.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title="Aucun secteur d'activité pour le moment"
        description="Ajoutez d'abord un secteur d'activité pour pouvoir configurer son questionnaire."
        ctaLabel="Ajouter un secteur"
        ctaHref="/dashboard/secteurs"
      />
    );
  }

  // Sécurité: si le sector param ne correspond à aucun secteur du pro
  // (id invalide, secteur d'un autre pro, secteur supprimé...), on retombe
  // silencieusement sur le premier secteur plutôt que d'afficher une erreur.
  const selectedSectorId = sectors.some((sector) => sector.id === sectorIdParam)
    ? (sectorIdParam as string)
    : sectors[0].id;

  const selectedSector = sectors.find(
    (sector) => sector.id === selectedSectorId,
  )!;

  const [preconfiguredResult, overridesResult, customResult] =
    await Promise.all([
      selectedSector.preconfigured_sector_id
        ? supabase
            .from('preconfigured_questions')
            .select('*')
            .eq(
              'preconfigured_sector_id',
              selectedSector.preconfigured_sector_id,
            )
            .order('position', { ascending: true })
        : Promise.resolve({ data: [] as PreconfiguredQuestion[] }),
      // Note: on récupère TOUS les overrides du pro, pas filtrés par secteur.
      // mergeAndSortQuestions ignore ceux qui ne correspondent à aucune
      // question préconfigurée du secteur sélectionné (via Map lookup) —
      // acceptable au volume attendu, à revoir seulement si un pro accumule
      // des centaines d'overrides.
      supabase
        .from('pro_question_overrides')
        .select('*')
        .eq('profile_id', user.id),
      supabase
        .from('pro_questions')
        .select('*')
        .eq('pro_sector_id', selectedSectorId)
        .order('position', { ascending: true }),
    ]);

  const mergedQuestions = mergeAndSortQuestions(
    (preconfiguredResult.data ?? []) as PreconfiguredQuestion[],
    (overridesResult.data ?? []) as ProQuestionOverride[],
    (customResult.data ?? []) as ProQuestion[],
  );

  return (
    <QuestionnairesPageContent
      sectors={sectors}
      selectedSectorId={selectedSectorId}
      questions={mergedQuestions}
      plan={plan}
    />
  );
}

// Réexporté ici pour que QuestionRow puisse afficher le badge
// de type sans redéfinir le mapping
export { getQuestionTypeLabel };
