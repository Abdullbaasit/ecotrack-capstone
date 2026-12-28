
'use client';

import { usePathname } from 'next/navigation';
import { Bell, CircleUserRound, Menu } from 'lucide-react';
import { navigation } from '@/data/stations';
import { useMobileNavigation } from './MobileNavigationContext';

export default function Header() {
  const pathname = usePathname();
  const { open, setOpen } = useMobileNavigation();

  const page =
    navigation.find(({ href }) => href === pathname)?.label ??
    (pathname === '/report-incident'
      ? 'Report an Environmental Issue'
      : 'EcoTrack');

  return (
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen(!open)}
          className="shrink-0 rounded-xl border border-emerald-200 bg-white p-2 text-emerald-950 shadow-sm transition-colors hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-widest text-emerald-700">
            Environmental monitoring
          </p>

          <h2 className="truncate text-xl font-semibold text-slate-900">
            {page}
          </h2>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 sm:inline">
          Demo environment
        </span>

        <span
          aria-label="Notifications indicator"
          className="rounded-full border border-slate-200 p-2 text-slate-600"
        >
          <Bell size={18} />
        </span>

        <span
          aria-label="User profile"
          className="rounded-full bg-emerald-100 p-2 text-emerald-900"
        >
          <CircleUserRound size={20} />
        </span>
      </div>
    </header>
  );
}
