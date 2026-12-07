import { useState } from 'react';
import { Users } from 'lucide-react';

export function Header() {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
        <div className="flex items-center">
          {!logoError ? (
            <img
              src="/hisaab-logo.png"
              alt="Hisaab"
              onError={() => setLogoError(true)}
              className="h-16 w-auto object-contain sm:h-20"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <Users className="h-5 w-5" />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
