// src/app/[locale]/(dashboard)/dashboard/questionnaires/loading.tsx

import { Skeleton } from '@/components/ui/skeleton';

export default function QuestionnairesLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Chargement des questionnaires"
      className="flex flex-col gap-6 sm:flex-row"
    >
      <div className="flex w-full flex-col gap-2 sm:w-56">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-md" />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}
