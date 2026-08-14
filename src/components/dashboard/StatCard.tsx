// src/components/dashboard/StatCard.tsx
import { Card, CardContent } from '@/components/ui/card';

export interface StatCardProps {
  label: string;
  value: string | number;
}

export const StatCard = ({ label, value }: StatCardProps) => {
  return (
    <Card>
      <CardContent>
        <h3 className="h2">{value}</h3>
        <p className="mt-1 text-sm text-text-secondary">{label}</p>
      </CardContent>
    </Card>
  );
};
