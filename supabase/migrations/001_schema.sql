-- supabase/migrations/001_schema.sql
-- ============================================================================
-- BatiDevis — Schéma de base de données (Session 09)
-- À exécuter dans Supabase → SQL Editor
-- ============================================================================

-- Extension nécessaire pour gen_random_uuid() (activée par défaut sur Supabase,
-- on la déclare quand même par sécurité)
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. PROFILES — extension de auth.users, données métier du pro
-- ============================================================================

create table public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  slug                text unique not null,
  first_name          text not null,
  last_name           text not null,
  company_name        text,
  phone               text,
  email_pro           text,
  city                text,
  intervention_zone   text,
  siret               text,
  website_url         text,
  logo_url            text,
  avatar_url          text,
  welcome_message     text,
  plan                text not null default 'free' check (plan in ('free', 'pro', 'business')),
  trial_ends_at       timestamptz,
  stripe_customer_id  text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

comment on table public.profiles is 'Données métier du pro, en extension de auth.users';

-- ============================================================================
-- 2. PRECONFIGURED_SECTORS — secteurs créés par BatiDevis, disponible pour tous
-- ============================================================================

create table public.preconfigured_sectors (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  icon        text,
  is_active   bool not null default true,
  created_at  timestamptz not null default now()
);

-- ============================================================================
-- 3. PRO_SECTORS — secteurs activés par un pro (préconfiguré OU custom)
-- ============================================================================

create table public.pro_sectors (
  id                       uuid primary key default gen_random_uuid(),
  profile_id               uuid not null references public.profiles(id) on delete cascade,
  preconfigured_sector_id  uuid references public.preconfigured_sectors(id) on delete set null,
  custom_sector_name       text,
  is_active                bool not null default true,
  position                 int not null default 0,
  created_at               timestamptz not null default now(),

  constraint pro_sectors_source_check check (
    (preconfigured_sector_id is not null and custom_sector_name is null)
    or
    (preconfigured_sector_id is null and custom_sector_name is not null)
  )
);

-- ============================================================================
-- 4. QUESTIONS — préconfigurées (BatiDevis) et custom (pro)
-- ============================================================================

create table public.preconfigured_questions (
  id                       uuid primary key default gen_random_uuid(),
  preconfigured_sector_id  uuid not null references public.preconfigured_sectors(id) on delete cascade,
  label                    text not null,
  type                     text not null check (type in ('text', 'number', 'single_choice', 'multi_choice', 'single_visual', 'multi_visual', 'counter')),
  unit                     text,
  is_required              bool not null default true,
  is_hidden_by_default     bool not null default false,
  position                 int not null default 0,
  pricing_type             text default 'none' check (pricing_type in ('none', 'fixed', 'per_unit', 'coefficient')),
  amount                   numeric(10,2),
  unit_label               text,
  created_at               timestamptz not null default now()
);

create table public.pro_questions (
  id             uuid primary key default gen_random_uuid(),
  pro_sector_id  uuid not null references public.pro_sectors(id) on delete cascade,
  label          text not null,
  type           text not null check (type in ('text', 'number', 'single_choice', 'multi_choice', 'single_visual', 'multi_visual', 'counter')),
  unit           text,
  is_required    bool not null default true,
  position       int not null default 0,
  pricing_type   text default 'none' check (pricing_type in ('none', 'fixed', 'per_unit', 'coefficient')),
  amount         numeric(10,2),
  unit_label     text,
  created_at     timestamptz not null default now()
);

-- ============================================================================
-- 5. OPTIONS — réponses possibles pour choix unique/multiple/visuel
-- ============================================================================

create table public.preconfigured_question_options (
  id           uuid primary key default gen_random_uuid(),
  question_id  uuid not null references public.preconfigured_questions(id) on delete cascade,
  label        text not null,
  image_url    text,
  position     int not null default 0
);

create table public.pro_question_options (
  id           uuid primary key default gen_random_uuid(),
  question_id  uuid not null references public.pro_questions(id) on delete cascade,
  label        text not null,
  image_url    text,
  position     int not null default 0
);

-- ============================================================================
-- 6. OPTION PRICING — tarif défini par CHAQUE pro pour une option
-- (une option préconfigurée peut avoir un tarif différent par pro)
-- ============================================================================

create table public.preconfigured_option_pricing (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references public.profiles(id) on delete cascade,
  option_id     uuid not null references public.preconfigured_question_options(id) on delete cascade,
  pricing_type  text not null default 'none' check (pricing_type in ('none', 'fixed', 'per_unit', 'coefficient')),
  amount        numeric(10,2),
  coefficient   numeric(5,2),
  unit_label    text,

  unique (profile_id, option_id)
);

create table public.pro_option_pricing (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references public.profiles(id) on delete cascade,
  option_id     uuid not null references public.pro_question_options(id) on delete cascade,
  pricing_type  text not null default 'none' check (pricing_type in ('none', 'fixed', 'per_unit', 'coefficient')),
  amount        numeric(10,2),
  coefficient   numeric(5,2),
  unit_label    text,

  unique (profile_id, option_id)
);

-- ============================================================================
-- 7. PRO_QUESTION_OVERRIDES — un pro masque/réordonne une question préconfigurée
-- ============================================================================

create table public.pro_question_overrides (
  id                          uuid primary key default gen_random_uuid(),
  profile_id                  uuid not null references public.profiles(id) on delete cascade,
  preconfigured_question_id   uuid not null references public.preconfigured_questions(id) on delete cascade,
  is_hidden                   bool not null default false,
  position_override           int,

  unique (profile_id, preconfigured_question_id)
);

-- ============================================================================
-- 8. QUOTES — devis générés par les clients finaux
-- ============================================================================

create table public.quotes (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid not null references public.profiles(id) on delete cascade,
  pro_sector_id  uuid references public.pro_sectors(id) on delete set null,
  first_name     text not null,
  last_name      text not null,
  email          text not null,
  phone          text,
  amount_min     numeric(10,2) not null,
  amount_max     numeric(10,2) not null,
  status         text not null default 'sent' check (status in ('sent', 'expired')),
  pdf_url        text,
  expires_at     timestamptz not null,
  created_at     timestamptz not null default now()
);

create table public.quote_answers (
  id                          uuid primary key default gen_random_uuid(),
  quote_id                    uuid not null references public.quotes(id) on delete cascade,
  preconfigured_question_id   uuid references public.preconfigured_questions(id) on delete set null,
  pro_question_id             uuid references public.pro_questions(id) on delete set null,
  answer_text                 text,
  answer_number                numeric,
  created_at                   timestamptz not null default now(),

  constraint quote_answers_source_check check (
    (preconfigured_question_id is not null and pro_question_id is null)
    or
    (preconfigured_question_id is null and pro_question_id is not null)
  )
);

create table public.quote_answer_options (
  id                         uuid primary key default gen_random_uuid(),
  quote_answer_id            uuid not null references public.quote_answers(id) on delete cascade,
  preconfigured_option_id    uuid references public.preconfigured_question_options(id) on delete set null,
  pro_option_id              uuid references public.pro_question_options(id) on delete set null,

  constraint quote_answer_options_source_check check (
    (preconfigured_option_id is not null and pro_option_id is null)
    or
    (preconfigured_option_id is null and pro_option_id is not null)
  )
);

-- ============================================================================
-- 9. SUBSCRIPTIONS — abonnements Stripe
-- ============================================================================

create table public.subscriptions (
  id                       uuid primary key default gen_random_uuid(),
  profile_id               uuid not null references public.profiles(id) on delete cascade,
  stripe_subscription_id   text unique not null,
  stripe_price_id          text not null,
  plan                     text not null check (plan in ('free', 'pro', 'business')),
  billing_interval         text not null check (billing_interval in ('month', 'year')),
  status                   text not null,
  current_period_start     timestamptz not null,
  current_period_end       timestamptz not null,
  cancel_at_period_end     bool not null default false,
  canceled_at              timestamptz,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

-- ============================================================================
-- 10. INDEX — accélérer les requêtes les plus fréquentes
-- ============================================================================

create index idx_pro_sectors_profile_id on public.pro_sectors(profile_id);
create index idx_pro_questions_pro_sector_id on public.pro_questions(pro_sector_id);
create index idx_preconfigured_questions_sector_id on public.preconfigured_questions(preconfigured_sector_id);
create index idx_pro_question_options_question_id on public.pro_question_options(question_id);
create index idx_preconfigured_question_options_question_id on public.preconfigured_question_options(question_id);
create index idx_quotes_profile_id on public.quotes(profile_id);
create index idx_quotes_status on public.quotes(status);
create index idx_quote_answers_quote_id on public.quote_answers(quote_id);
create index idx_quote_answer_options_quote_answer_id on public.quote_answer_options(quote_answer_id);
create index idx_subscriptions_profile_id on public.subscriptions(profile_id);

-- ============================================================================
-- 11. TRIGGER — mise à jour automatique de updated_at
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();
