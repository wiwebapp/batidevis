-- supabase/migrations/003_profile_trigger.sql
-- ============================================================================
-- BatiDevis — Trigger : création automatique du profil à l'inscription
-- À exécuter après 001_schema.sql et 002_rls.sql
--
-- Dès qu'une ligne est insérée dans auth.users (inscription email OU Google),
-- ce trigger crée automatiquement la ligne correspondante dans public.profiles.
-- Fonctionne pour les 2 flows d'inscription sans code custom dans chacun.
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta_first_name text;
  meta_last_name  text;
  base_slug       text;
begin
  -- first_name / last_name récupérés depuis les metadata passées au signUp()
  -- (options.data côté client) — 'Utilisateur' en repli si absent (ex: cas
  -- imprévu ou signUp appelé sans metadata)
  meta_first_name := coalesce(nullif(trim(new.raw_user_meta_data->>'first_name'), ''), 'Utilisateur');
  meta_last_name  := coalesce(nullif(trim(new.raw_user_meta_data->>'last_name'), ''), '');

  -- Slug de base à partir du nom, nettoyé (minuscules, tirets, pas de caractères spéciaux)
  base_slug := lower(regexp_replace(meta_first_name || '-' || meta_last_name, '[^a-zA-Z0-9]+', '-', 'g'));
  base_slug := trim(both '-' from base_slug);

  -- Suffixe basé sur l'UUID pour garantir l'unicité sans boucle de vérification
  -- (le pro pourra personnaliser son slug plus tard depuis /dashboard/parametres)
  insert into public.profiles (id, slug, first_name, last_name, email_pro)
  values (
    new.id,
    base_slug || '-' || substr(new.id::text, 1, 8),
    meta_first_name,
    meta_last_name,
    new.email
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
