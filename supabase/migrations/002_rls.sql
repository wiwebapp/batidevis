-- supabase/migrations/001_rls.sql
-- ============================================================================
-- BatiDevis — Row Level Security (Session 09, étape 2)
-- À exécuter après 001_schema.sql
--
-- Principe retenu :
-- · Les pages publiques ([slug]) et la soumission de devis passent par des
--   Route Handlers Next.js avec la clé service_role → elles bypass RLS.
-- · Le RLS ci-dessous protège donc uniquement l'accès authentifié (dashboard) :
--   chaque pro ne voit/modifie que ses propres données.
-- · Aucune policy INSERT publique sur quotes/quote_answers/quote_answer_options :
--   seul service_role peut y écrire (depuis le Route Handler de soumission).
-- ============================================================================

-- ============================================================================
-- 1. PROFILES
-- ============================================================================

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ============================================================================
-- 2. PRECONFIGURED_SECTORS / PRECONFIGURED_QUESTIONS / PRECONFIGURED_QUESTION_OPTIONS
-- Données de référence gérées par BatiDevis (pas d'admin UI au MVP → écriture
-- faite manuellement en base ou via service_role). Lecture ouverte aux pros
-- connectés (nécessaire pour peupler les modales "Ajouter un secteur/question").
-- ============================================================================

alter table public.preconfigured_sectors enable row level security;
alter table public.preconfigured_questions enable row level security;
alter table public.preconfigured_question_options enable row level security;

create policy "preconfigured_sectors_select_authenticated"
  on public.preconfigured_sectors for select
  to authenticated
  using (true);

create policy "preconfigured_questions_select_authenticated"
  on public.preconfigured_questions for select
  to authenticated
  using (true);

create policy "preconfigured_question_options_select_authenticated"
  on public.preconfigured_question_options for select
  to authenticated
  using (true);

-- ============================================================================
-- 3. PRO_SECTORS — CRUD limité au propriétaire
-- ============================================================================

alter table public.pro_sectors enable row level security;

create policy "pro_sectors_all_own"
  on public.pro_sectors for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- ============================================================================
-- 4. PRO_QUESTIONS — CRUD limité au propriétaire (via pro_sectors)
-- ============================================================================

alter table public.pro_questions enable row level security;

create policy "pro_questions_all_own"
  on public.pro_questions for all
  using (
    exists (
      select 1 from public.pro_sectors
      where pro_sectors.id = pro_questions.pro_sector_id
      and pro_sectors.profile_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.pro_sectors
      where pro_sectors.id = pro_questions.pro_sector_id
      and pro_sectors.profile_id = auth.uid()
    )
  );

-- ============================================================================
-- 5. PRO_QUESTION_OPTIONS — CRUD limité au propriétaire (via pro_questions → pro_sectors)
-- ============================================================================

alter table public.pro_question_options enable row level security;

create policy "pro_question_options_all_own"
  on public.pro_question_options for all
  using (
    exists (
      select 1 from public.pro_questions
      join public.pro_sectors on pro_sectors.id = pro_questions.pro_sector_id
      where pro_questions.id = pro_question_options.question_id
      and pro_sectors.profile_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.pro_questions
      join public.pro_sectors on pro_sectors.id = pro_questions.pro_sector_id
      where pro_questions.id = pro_question_options.question_id
      and pro_sectors.profile_id = auth.uid()
    )
  );

-- ============================================================================
-- 6. OPTION PRICING — profile_id direct sur la table → check simple
-- ============================================================================

alter table public.preconfigured_option_pricing enable row level security;
alter table public.pro_option_pricing enable row level security;

create policy "preconfigured_option_pricing_all_own"
  on public.preconfigured_option_pricing for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

create policy "pro_option_pricing_all_own"
  on public.pro_option_pricing for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- ============================================================================
-- 7. PRO_QUESTION_OVERRIDES — profile_id direct sur la table
-- ============================================================================

alter table public.pro_question_overrides enable row level security;

create policy "pro_question_overrides_all_own"
  on public.pro_question_overrides for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- ============================================================================
-- 8. QUOTES / QUOTE_ANSWERS / QUOTE_ANSWER_OPTIONS
-- Lecture seule pour le pro propriétaire (dashboard "Devis générés").
-- Aucune policy INSERT/UPDATE/DELETE : l'écriture passe exclusivement par le
-- Route Handler public (service_role), jamais depuis le client authentifié.
-- ============================================================================

alter table public.quotes enable row level security;
alter table public.quote_answers enable row level security;
alter table public.quote_answer_options enable row level security;

create policy "quotes_select_own"
  on public.quotes for select
  using (auth.uid() = profile_id);

create policy "quote_answers_select_own"
  on public.quote_answers for select
  using (
    exists (
      select 1 from public.quotes
      where quotes.id = quote_answers.quote_id
      and quotes.profile_id = auth.uid()
    )
  );

create policy "quote_answer_options_select_own"
  on public.quote_answer_options for select
  using (
    exists (
      select 1 from public.quote_answers
      join public.quotes on quotes.id = quote_answers.quote_id
      where quote_answers.id = quote_answer_options.quote_answer_id
      and quotes.profile_id = auth.uid()
    )
  );

-- ============================================================================
-- 9. SUBSCRIPTIONS — lecture seule pour le pro propriétaire.
-- Écriture réservée à service_role (webhooks Stripe).
-- ============================================================================

alter table public.subscriptions enable row level security;

create policy "subscriptions_select_own"
  on public.subscriptions for select
  using (auth.uid() = profile_id);
