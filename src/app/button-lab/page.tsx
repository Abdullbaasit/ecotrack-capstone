'use client'

import { useRef } from 'react';
import StatefulActionButton from '@/components/features/StatefulActionButton';

export default function ButtonLabPage() {
  const hasFailedOnce = useRef(false);
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-4xl">

        <header className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-700">
            FE-AA1 · Motion & State
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            Buttons with a Brain
          </h1>

          <p className="mt-3 max-w-2xl text-slate-600">
            Explore interactive buttons that communicate their
            state through motion, visual feedback and animation.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

          <h2 className="mb-3 text-lg font-semibold text-slate-900">
            Interactive Button
          </h2>

          <p className="mb-6 text-sm text-slate-600">
            Click the button to experience its idle, loading
            and success states.
          </p>

          <div className="flex flex-wrap gap-4">

  <StatefulActionButton
    label="Random Outcome"
    onClick={async () => {
      if (Math.random() < 0.2) {
        throw new Error('Simulated random failure');
      }
    }}
  />

  <StatefulActionButton
    label="Force Success"
    onClick={async () => {
      console.log('Action completed successfully');
    }}
  />

    <StatefulActionButton
  label="Test Retry"
  onClick={async () => {
    if (!hasFailedOnce.current) {
      hasFailedOnce.current = true;
      throw new Error('First attempt failed');
    }

    console.log('Retry successful!');
  }}
/>

    </div>

        </section>

      </div>
    </main>
  );
}
