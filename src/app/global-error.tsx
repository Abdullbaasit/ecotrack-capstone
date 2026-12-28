'use client';

import './globals.css';
import { RefreshCw } from 'lucide-react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 font-sans text-slate-900 antialiased">
        <main className="flex min-h-screen items-center justify-center px-4 py-12">
          <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h1 className="text-2xl font-bold">EcoTrack is temporarily unavailable</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              An unexpected application error occurred. Please try again.
            </p>
            <button
              type="button"
              onClick={() => reset()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <RefreshCw size={16} aria-hidden="true" />
              Reload application
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
