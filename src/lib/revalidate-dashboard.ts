// src/lib/revalidate-dashboard.ts

import { getLocale } from 'next-intl/server';
import { revalidatePath } from 'next/cache';
import 'server-only';

export const revalidateDashboardPage = async (page: string) => {
  const locale = await getLocale();
  revalidatePath(`/${locale}/dashboard/${page}`);
};
