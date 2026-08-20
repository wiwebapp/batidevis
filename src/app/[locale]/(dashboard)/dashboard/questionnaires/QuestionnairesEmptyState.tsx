// src/app/[locale]/(dashboard)/dashboard/questionnaires/QuestionnairesEmptyState.tsx

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { ListChecks } from 'lucide-react';

export const QuestionnairesEmptyState = () => {
  return (
    <div className="flex h-[80vh] flex-col items-center justify-center gap-3 py-20 text-center">
      <ListChecks className="h-10 w-10 text-text-tertiary" />
      <h2 className="h4">Aucun secteur d&apos;activité pour le moment</h2>
      <p className="max-w-sm text-sm text-text-secondary">
        Ajouter d&apos;abord un .secteur d&apos;activité pour pouvoir configurer
        son questionnaires.
      </p>
      <Button variant="primary" className="mt-1" asChild>
        <Link href="/dashboard/secteurs">Ajouter un secteur</Link>
      </Button>
    </div>
  );
};
