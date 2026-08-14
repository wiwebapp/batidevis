// src/components/dashboard/QuickAccessCard.tsx
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { LucideIcon } from 'lucide-react';

interface QuickAccessCardProps {
  label: string;
  href: string;
  icon: LucideIcon;
}
export const QuickAccessCard = ({
  label,
  href,
  icon: Icon,
}: QuickAccessCardProps) => {
  return (
    <Link href={href}>
      <Card className="transition-colors hover:border-brand-primary/40 hover:bg-brand-primary/5">
        <CardContent className="space-y-2">
          <Icon className="w-5 h-5 text-brand-primary" />
          <h3 className="h4">{label}</h3>
        </CardContent>
      </Card>
    </Link>
  );
};
