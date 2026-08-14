// src/i18n/navigation.ts
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// Wrapper autour de next/link et next/navigation qui préfixe automatiquement
// Les chemins avec la locale active (ex: /dashboard -> /fr/dashboard)
// À utiliser partout dans l'app à la place de next/link et next/navigation.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
