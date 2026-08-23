// src/components/ui/logo.tsx

import Link from 'next/link';

export const Logo = () => {
  return (
    <Link href="/" className="flex items-center gap-2">
      <div className="w-9 h-9 rounded-sm bg-brand-dark flex items-center justify-center">
        <span className="text-brand-primary font-bold">B</span>
      </div>
      <div className="font-heading text-lg font-semibold text-text-primary">
        Bati<span className="text-brand-primary">Devis</span>
      </div>
    </Link>
  );
};
