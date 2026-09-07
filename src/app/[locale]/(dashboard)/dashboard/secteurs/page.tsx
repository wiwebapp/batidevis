// src/app/[locale]/(dashboard)/dashboard/secteurs/page.tsx

import { formatCountLabel, pluralize } from '@/lib/format';
import { getSectorLimit, isSectorLimitReached } from '@/lib/plans';
import { getVisibleQuestions, mergeAndSortQuestions } from '@/lib/questions';
import { getAuthenticatedProfile } from '@/lib/supabase/authenticated-profile';
import type {
  Plan,
  PreconfiguredQuestion,
  ProQuestion,
  ProQuestionOverride,
  ProSectorListRow,
} from '@/types';
import { SectorsPageContent } from './SectorsPageContent';

export default async function SectorsPage() {
  const { supabase, user } = await getAuthenticatedProfile();

  if (!user) return null;

  const [
    { data: profile },
    { data: proSectorsRaw },
    { data: allPreconfigured },
  ] = await Promise.all([
    supabase.from('profiles').select('plan').eq('id', user.id).single(),
    supabase
      .from('pro_sectors')
      .select(
        'id, custom_sector_name, is_active, position, preconfigured_sector_id, preconfigured_sectors(name)',
      )
      .eq('profile_id', user.id)
      .order('position', { ascending: true }),
    supabase
      .from('preconfigured_sectors')
      .select('id, name')
      .eq('is_active', true)
      .order('name', { ascending: true }),
  ]);

  const plan = (profile?.plan ?? 'free') as Plan;
  const proSectors = (proSectorsRaw ?? []) as unknown as ProSectorListRow[];
  const sectorIds = proSectors.map((sector) => sector.id);
  const preconfiguredSectorIds = [
    ...new Set(
      proSectors
        .map((sector) => sector.preconfigured_sector_id)
        .filter((id): id is string => id !== null),
    ),
  ];

  // Secteurs préconfigurés que le pro n'a pas encore ajoutés — seuls ceux-là
  // sont proposés dans la modale d'ajout
  const addedPreconfiguredIds = new Set(
    proSectors
      .map((sector) => sector.preconfigured_sector_id)
      .filter((id): id is string => id !== null),
  );
  const availablePreconfiguredSectors = (allPreconfigured ?? []).filter(
    (sector) => !addedPreconfiguredIds.has(sector.id),
  );

  const [
    { data: allPreconfiguredQuestions },
    { data: allOverrides },
    { data: allCustomQuestions },
  ] = await Promise.all([
    preconfiguredSectorIds.length
      ? supabase
          .from('preconfigured_questions')
          .select('*')
          .in('preconfigured_sector_id', preconfiguredSectorIds)
      : Promise.resolve({ data: [] as PreconfiguredQuestion[] }),
    supabase
      .from('pro_question_overrides')
      .select('*')
      .eq('profile_id', user.id),
    sectorIds.length
      ? supabase
          .from('pro_questions')
          .select('*')
          .in('pro_sector_id', sectorIds)
      : Promise.resolve({ data: [] as ProQuestion[] }),
  ]);

  const questionCountBySector: Record<string, number> = {};
  for (const sector of proSectors) {
    const preconfiguredForSector = (allPreconfiguredQuestions ?? []).filter(
      (q) => q.preconfigured_sector_id === sector.preconfigured_sector_id,
    );
    const customForSector = (allCustomQuestions ?? []).filter(
      (q) => q.pro_sector_id === sector.id,
    );
    const merged = mergeAndSortQuestions(
      preconfiguredForSector,
      (allOverrides ?? []) as ProQuestionOverride[],
      customForSector,
    );

    // On ne compte que les questions visibles pour le pro, pas celles qui sont masquées.
    questionCountBySector[sector.id] = getVisibleQuestions(merged).length;
  }

  const sectorLimit = getSectorLimit(plan);
  /**
   * Règle métier:
   *  - Les secteurs désactivés comptent dans la limite.
   *  - On compte donc proSectors.length en entier, pas un sous ensemble filtré.
   */
  const limitReached = isSectorLimitReached(plan, proSectors.length);

  const counterLabel =
    sectorLimit === null
      ? formatCountLabel(proSectors.length, 'secteur')
      : `${proSectors.length} / ${sectorLimit} ${pluralize(sectorLimit, 'secteur')}`;

  return (
    <SectorsPageContent
      proSectors={proSectors}
      questionCountBySector={questionCountBySector}
      availablePreconfiguredSectors={availablePreconfiguredSectors}
      plan={plan}
      limitReached={limitReached}
      counterLabel={counterLabel}
    />
  );
}
