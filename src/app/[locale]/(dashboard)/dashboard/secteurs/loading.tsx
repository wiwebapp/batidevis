// src/app/[locale]/(dashboard)/dashboard/secteurs/loading.tsx

import { Skeleton } from '@/components/ui/skeleton';

// Next.js affiche automatiquement ce fichier pendant le chargement des
// données de page.tsx (Suspense implicite au niveau du segment de route).
export default function SecteursLoading() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <span className="sr-only">
        Chargement des secteurs d&apos;activité...
      </span>

      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-44" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 rounded-md border border-border-default bg-background-card p-4"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
