// src/lib/dashboard-nav.ts

import {
  BarChart3,
  FileText,
  Layers,
  LayoutGrid,
  Link2,
  ListChecks,
  Palette,
  Settings,
  Tag,
  type LucideIcon,
} from 'lucide-react';

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface DashboardNavGroup {
  items: DashboardNavItem[];
}

// Source unique de vérité pour la navigation dashboard.
// Utilisée à la fois par la Sidebar (liste des liens) et le Header
// (déduction du titre de page à partir du pathname).
export const dashboardNavGroups: DashboardNavGroup[] = [
  {
    items: [
      {
        label: 'Accueil',
        href: '/dashboard',
        icon: LayoutGrid,
      },
      {
        label: "Secteurs d'activité",
        href: '/dashboard/secteurs',
        icon: Layers,
      },
      {
        label: 'Questionnaires',
        href: '/dashboard/questionnaires',
        icon: ListChecks,
      },
      {
        label: 'Tarifs',
        href: '/dashboard/tarifs',
        icon: Tag,
      },
      {
        label: 'Apparence',
        href: '/dashboard/apparence',
        icon: Palette,
      },
      {
        label: 'Integration',
        href: '/dashboard/integration',
        icon: Link2,
      },
    ],
  },
  {
    items: [
      {
        label: 'Devis générés',
        href: '/dashboard/devis',
        icon: FileText,
      },
      {
        label: 'Statistiques',
        href: '/dashboard/statistiques',
        icon: BarChart3,
      },
    ],
  },
  {
    items: [
      {
        label: 'Paramètres',
        href: '/dashboard/parametres',
        icon: Settings,
      },
    ],
  },
];

/**
 * Retourne la liste complète des items de navigation du dashboard, 
 * aplatie à partir des groupes.
 * Utile pour rechercher le titre de page actif à partir du pathname.
 * @returns La liste complète des items de navigation du dashboard
 */
export const dashboardNavItems: DashboardNavItem[] = dashboardNavGroups.flatMap(
  (group) => group.items,
);
