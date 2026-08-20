// src/app/[locale]/(dashboard)/dashboard/questionnaires/QuestionnairesPageContent.tsx

import type { MergedQuestion, ProSectorListRow } from '@/types';
import { getQuestionTypeLabel } from './page';
import { SectorsSidebar } from '@/components/dashboard/shared/SectorsSidebar';

export interface QuestionnairesPageContentProps {
  sectors: ProSectorListRow[];
  selectedSectorId: string;
  questions: MergedQuestion[];
}

export const QuestionnairesPageContent = ({
  sectors,
  selectedSectorId,
  questions,
}: QuestionnairesPageContentProps) => {
  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <SectorsSidebar sectors={sectors} selectedSectorId={selectedSectorId} />

      <div className="flex-1">
        {questions.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border-default py-16 text-center">
            <p className="text-sm text-text-secondary">
              Aucune question pour ce secteur pour le moment.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {questions.map((question) => (
              <li
                key={question.id}
                className="flex items-center justify-between rounded-md border border-border-default bg-background-card px-4 py-3"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-text-primary">
                    {question.label}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {getQuestionTypeLabel(question.type)}
                    {question.is_required ? ' . Obligatoire' : ' . Optionnel'}
                    {question.is_hidden ? ' . Masquée' : ''}
                  </span>
                </div>
                <span className="rounded-full bg-background-subtle px-2 py-0.5 text-xs text-text-tertiary">
                  {question.source === 'preconfigured'
                    ? 'Préconfigurée'
                    : 'Custom'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
