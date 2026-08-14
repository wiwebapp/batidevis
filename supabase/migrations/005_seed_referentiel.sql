-- supabase/migrations/005_seed_referentiel.sql
-- ============================================================================
-- BatiDevis — Seed référentiel (secteurs + questions préconfigurés)
-- Données de production, pas des dummy data : nécessaires dès la session 10
-- pour peupler la modale "Ajouter un secteur" dans /dashboard/secteurs.
-- Sûr à relancer plusieurs fois (on delete avant d'insérer).
-- ============================================================================

delete from public.preconfigured_sectors; -- cascade sur questions/options via ON DELETE CASCADE

-- ============================================================================
-- Secteur : Peinture
-- ============================================================================

with sector as (
  insert into public.preconfigured_sectors (name, icon)
  values ('Peinture', 'paint-roller')
  returning id
),
q_piece as (
  insert into public.preconfigured_questions (preconfigured_sector_id, label, type, is_required, position)
  select id, 'Quelle pièce souhaitez-vous peindre ?', 'single_choice', true, 0 from sector
  returning id
),
q_surface as (
  insert into public.preconfigured_questions (preconfigured_sector_id, label, type, unit, is_required, position, pricing_type, amount, unit_label)
  select id, 'Quelle est la surface approximative ?', 'number', 'm²', true, 1, 'per_unit', 25.00, '€/m²' from sector
  returning id
),
q_etat as (
  insert into public.preconfigured_questions (preconfigured_sector_id, label, type, is_required, position)
  select id, 'Quel est l''état actuel des murs ?', 'single_choice', true, 2 from sector
  returning id
)
insert into public.preconfigured_question_options (question_id, label, position)
select q_piece.id, label, position
from q_piece,
  (values ('Salon', 0), ('Chambre', 1), ('Cuisine', 2), ('Salle de bain', 3)) as v(label, position)
union all
select q_etat.id, label, position
from q_etat,
  (values ('Bon état', 0), ('État moyen', 1), ('Mauvais état', 2)) as v(label, position);

-- ============================================================================
-- Secteur : Maçonnerie
-- ============================================================================

with sector as (
  insert into public.preconfigured_sectors (name, icon)
  values ('Maçonnerie', 'brick-wall')
  returning id
),
q_type as (
  insert into public.preconfigured_questions (preconfigured_sector_id, label, type, is_required, position)
  select id, 'Quel type de travaux ?', 'single_choice', true, 0 from sector
  returning id
),
q_surface as (
  insert into public.preconfigured_questions (preconfigured_sector_id, label, type, unit, is_required, position, pricing_type, amount, unit_label)
  select id, 'Quelle est la surface approximative ?', 'number', 'm²', true, 1, 'per_unit', 80.00, '€/m²' from sector
  returning id
)
insert into public.preconfigured_question_options (question_id, label, position)
select q_type.id, label, position
from q_type,
  (values ('Construction de mur', 0), ('Rénovation de façade', 1), ('Fondations', 2)) as v(label, position);

-- ============================================================================
-- Secteur : Carrelage
-- ============================================================================

with sector as (
  insert into public.preconfigured_sectors (name, icon)
  values ('Carrelage', 'grid-3x3')
  returning id
)
insert into public.preconfigured_questions (preconfigured_sector_id, label, type, unit, is_required, position, pricing_type, amount, unit_label)
select id, 'Quelle est la surface à carreler ?', 'number', 'm²', true, 0, 'per_unit', 45.00, '€/m²' from sector;

-- ============================================================================
-- Secteur : Rénovation
-- ============================================================================

with sector as (
  insert into public.preconfigured_sectors (name, icon)
  values ('Rénovation', 'hammer')
  returning id
)
insert into public.preconfigured_questions (preconfigured_sector_id, label, type, is_required, position)
select id, 'Quel type de rénovation envisagez-vous ?', 'single_choice', true, 0 from sector;
