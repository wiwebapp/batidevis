// src/app/[locale]/(dashboard)/dashboard/page.tsx 
import { OnboardingChecklist } from '@/components/dashboard/OnboardingChecklist';
import { QuickAccessCard } from '@/components/dashboard/QuickAccessCard';
import { QuoteStatusBadge } from '@/components/dashboard/QuoteStatusBadge';
import { StatCard } from '@/components/dashboard/StatCard';
import { Link } from '@/i18n/navigation';
import { formatCurrencyRange, formatDateShort } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { RecentQuoteRow } from '@/types';
import { BarChart3, Layers, Link2, ListChecks } from 'lucide-react';

export default async function DashboardHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [
    { data: profile },
    { data: proSectors },
    { data: allQuoteEmails },
    { count: quotesThisMonth },
    { count: quotesTotal },
    { count: propOptionPricingCount },
    { count: preconfiguredOptionPricingCount },
    { data: recentQuoteRaw },
  ] = await Promise.all([
    supabase.from('profiles').select('first_name').eq('id', user.id).single(),
    supabase
      .from('pro_sectors')
      .select('id, is_active')
      .eq('profile_id', user.id),
    supabase.from('quotes').select('email').eq('profile_id', user.id),
    supabase
      .from('quotes')
      .select('id', { count: 'exact', head: true })
      .eq('profile_id', user.id)
      .gte('created_at', startOfMonth.toISOString()),
    supabase
      .from('quotes')
      .select('id', { count: 'exact', head: true })
      .eq('profile_id', user.id),
    supabase
      .from('pro_option_pricing')
      .select('id', { count: 'exact', head: true })
      .eq('profile_id', user.id),
    supabase
      .from('preconfigured_option_pricing')
      .select('id', { count: 'exact', head: true })
      .eq('profile_id', user.id),
    supabase
      .from('quotes')
      .select(
        'id, first_name, last_name, amount_min, amount_max, status, created_at, pro_sectors(custom_sector_name, preconfigured_sectors(name))',
      )
      .eq('profile_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const proSectorIds = (proSectors ?? []).map((sector) => sector.id);
  const activeSectorsCount = (proSectors ?? []).filter(
    (sector) => sector.is_active,
  ).length;

  // Nombre de questions custom configurés, tous secteurs confondus
  const { count: proQuestionsCount } = proSectorIds.length
    ? await supabase
        .from('pro_questions')
        .select('id', { count: 'exact', head: true })
        .in('pro_sector_id', proSectorIds)
    : { count: 0 };

  const uniqueEmailsCount = new Set((allQuoteEmails ?? []).map((q) => q.email))
    .size;
  const recentQuotes = (recentQuoteRaw ?? []) as unknown as RecentQuoteRow[];

  /**
   * Étapes de la checklist onboarding - à affiner une fois les pages
   * Secteurs/Questionnaires/Tarifs/Integration codées :
   * - un secteur ajouté = au moins 1 ligne pro_sectors
   * - questionnaire configuré = au moins 1 question custom ajoutée
   * - tarifs renseignés = au moins 1 tarif configuré (préconfiguré ou custom)
   * - lien partagé = au moins 1 devis déjà reçu (signe que le lien a circulé)
   */
  const checklistItems = [
    {
      label: 'Ajouter votre premier secteur',
      href: '/dashboard/secteurs',
      done: proSectorIds.length > 0,
    },
    {
      label: 'Configurer votre questionnaire',
      href: '/dashboard/questionnaires',
      done: (proQuestionsCount ?? 0) > 0,
    },
    {
      label: 'Renseigner vos tarifs',
      href: '/dashboard/tarifs',
      done:
        (propOptionPricingCount ?? 0) > 0 ||
        (preconfiguredOptionPricingCount ?? 0) > 0,
    },
    {
      label: 'Partager votre lien client',
      href: '/dashboard/integration',
      done: (quotesTotal ?? 0) > 0,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h2 className="h2">
        Bonjour {profile?.first_name ?? ''} 👋
      </h2>

      <OnboardingChecklist items={checklistItems} />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Devis générés ce mois" value={quotesThisMonth ?? ''} />
        <StatCard label="Devis générés au total" value={quotesTotal ?? ''} />
        <StatCard label="Emails collectés" value={uniqueEmailsCount ?? ''} />
        <StatCard label="Secteurs actifs" value={activeSectorsCount ?? ''} />
      </div>

      <div className="rounded-md border border-border-default bg-background-card p-4">
        <div className="flex items-center justify-between">
          <h3 className="h4">
            Derniers devis
          </h3>
          <Link
            href="/dashboard/devis"
            className="text-sm font-medium text-brand-primary hover:underline"
          >
            Voir tout →
          </Link>
        </div>

        {recentQuotes.length === 0 ? (
          <p className="mt-4 text-sm text-text-secondary">
            Aucun devis généré pour le moment. Partagez votre lien client pour
            commencer à en recevoir.
          </p>
        ) : (
          <div className="mt-4 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-default text-xs uppercase tracking-wide text-text-tertiary">
                  <th className="pb-2 font-medium">Nom</th>
                  <th className="pb-2 font-medium">Secteur</th>
                  <th className="pb-2 font-medium">Montant</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Statut</th>
                  <th className="pb-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentQuotes.map((quote) => {
                  const sectorName =
                    quote.pro_sectors?.custom_sector_name ??
                    quote.pro_sectors?.preconfigured_sectors?.name ??
                    '—';

                  return (
                    <tr
                      key={quote.id}
                      className="border-b border-border-subtle last:border-0"
                    >
                      <td className="py-2 text-text-primary">
                        {quote.first_name} {quote.last_name}
                      </td>
                      <td className="py-2 text-text-primary">{sectorName}</td>
                      <td className="py-2 text-text-primary">
                        {formatCurrencyRange(
                          quote.amount_min,
                          quote.amount_max,
                        )}
                      </td>
                      <td className="py-2 text-text-primary">
                        {formatDateShort(quote.created_at)}
                      </td>
                      <td className="py-2">
                        <QuoteStatusBadge status={quote.status} />
                      </td>
                      <td className="py-2">
                        <Link
                          href={`/dashboard/devis/${quote.id}`}
                          className="text-text-secondary hover:text-text-primary"
                        >
                          Voir
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <QuickAccessCard
          label="Mes secteurs"
          href="/dashboard/secteurs"
          icon={Layers}
        />
        <QuickAccessCard
          label="Mes questionnaires"
          href="/dashboard/questionnaires"
          icon={ListChecks}
        />
        <QuickAccessCard
          label="Mon lien client"
          href="/dashboard/integration"
          icon={Link2}
        />
        <QuickAccessCard
          label="Statistiques"
          href="/dashboard/statistiques"
          icon={BarChart3}
        />
      </div>
    </div>
  );
}
