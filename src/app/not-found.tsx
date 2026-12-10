import Link from 'next/link';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold text-emerald-700">404 · Page not found</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">We could not find that page</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The page may have moved, or the address may be incorrect.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Home size={16} aria-hidden="true" />
          Return to EcoTrack
        </Link>
      </section>
    </main>
  );
}
