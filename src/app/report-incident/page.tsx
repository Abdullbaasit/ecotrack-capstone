
import type { Metadata } from 'next';
import {
  AlertTriangle,
  ShieldCheck,
  Info,
} from 'lucide-react';

import EnvironmentalIssueForm from '@/components/features/EnvironmentalIssueForm';

export const metadata: Metadata = {
  title: 'Report an Environmental Issue',
  description:
    'Submit an environmental incident report to EcoTrack.',
};

export default function ReportIncidentPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-7">

      <header>
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <AlertTriangle size={16} />
          EcoTrack · Community Reporting
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Report an Environmental Issue
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
          Help us identify environmental concerns across
          communities in Lagos. Submit a report with the
          relevant details so it can be reviewed.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">

        <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <ShieldCheck
            className="mt-0.5 shrink-0 text-emerald-700"
            size={21}
          />

          <div>
            <h2 className="text-sm font-semibold text-emerald-900">
              Responsible reporting
            </h2>

            <p className="mt-1 text-xs leading-5 text-emerald-800">
              Provide truthful and accurate observations
              about environmental incidents.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <Info
            className="mt-0.5 shrink-0 text-slate-500"
            size={21}
          />

          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              About submitted reports
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Reports are submitted for review and are not
              automatically verified environmental warnings.
            </p>
          </div>
        </div>

      </section>

      <EnvironmentalIssueForm />

      <footer className="border-t border-slate-200 pt-5">
        <p className="text-center text-xs leading-5 text-slate-400">
          EcoTrack Environmental Monitoring Dashboard ·
          Demonstration reporting service
        </p>
      </footer>

    </div>
  );
}
