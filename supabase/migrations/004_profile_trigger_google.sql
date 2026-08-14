-- supabase/migrations/004_profile_trigger_google.sql
-- ============================================================================
-- BatiDevis — Correction trigger : support metadata Google OAuth
-- À exécuter après 003_profile_trigger.sql
--
-- Problème : Google ne fournit pas 'first_name'/'last_name' dans les metadata,
-- mais 'full_name' (ou 'name') + 'avatar_url' (ou 'picture'). Le trigger
-- précédent ne gérait que le cas du formulaire email (first_name/last_name).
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
  meta_avatar_url text;
  google_full_name text;
  base_slug       text;
begin
  -- MetaData Google : full_name (ou name en repli)
  google_full_name := nullif(trim(coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name'
  )), '');

  -- Priorité : first_name/last_name (formulaire email) → given_name/family_name
  -- (Google, si scope demandé) → découpage de full_name (Google, cas courant)
  meta_first_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'first_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'given_name'), ''),
    split_part(google_full_name, ' ', 1),
    'Utilisateur'
  );

  meta_last_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'last_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'family_name'), ''),
    nullif(trim(substring(google_full_name from length(split_part(google_full_name, ' ', 1)) + 1)), ''),
    ''
  );

  -- Avatar Google : avatar_url (ou picture en repli). Absent pour l'inscription email.
  meta_avatar_url := nullif(trim(coalesce(
    new.raw_user_meta_data->>'avatar_url',
    new.raw_user_meta_data->>'picture'
  )), '');

  base_slug := lower(regexp_replace(meta_first_name || '-' || meta_last_name, '[^a-zA-Z0-9]+', '-', 'g'));
  base_slug := trim(both '-' from base_slug);

  insert into public.profiles (id, slug, first_name, last_name, email_pro, avatar_url)
  values (
    new.id,
    base_slug || '-' || substr(new.id::text, 1, 8),
    meta_first_name,
    meta_last_name,
    new.email,
    meta_avatar_url
  );

  return new;
end;
$$;

-- Le trigger existant (on_auth_user_created) pointe déjà vers cette fonction,
-- pas besoin de le recréer : "create or replace function" suffit.
