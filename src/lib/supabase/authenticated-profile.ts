// src/lib/supabase/authenticated-profile.ts

import { createClient } from '@/lib/supabase/server';
import type { Plan } from '@/types';
import 'server-only';

export const getAuthenticatedProfile = async () => {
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
