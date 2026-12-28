
'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Leaf,
  LoaderCircle,
  MapPin,
  Send,
} from 'lucide-react';


const categories = [
  'Air Pollution',
  'Water Contamination',
  'Improper Waste Disposal',
  'Noise Pollution',
  'Other',
] as const;

interface ReportForm {
  name: string;
  email: string;
  category: string;
  location: string;
  description: string;
}

const initialForm: ReportForm = {
  name: '',
  email: '',
  category: '',
  location: '',
  description: '',
};

export default function EnvironmentalIssueForm() {
  const [form, setForm] = useState<ReportForm>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [reportId, setReportId] = useState('');

  function updateField(
    field: keyof ReportForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError('');
    setIsSuccess(false);
    setReportId('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || 'Unable to submit your report.'
        );
      }

      setReportId(result.reportId || '');
      setIsSuccess(true);
      setForm(initialForm);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-100';

  return (
    <div className="space-y-6">

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
            <Leaf size={25} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Environmental Incident Report
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Help document environmental concerns in your
              community by providing accurate information
              about what you observed.
            </p>
          </div>
        </div>
      </section>

      {isSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 shrink-0" />

          <div>
            <p className="font-semibold">
              Report submitted successfully!
            </p>

            <p className="mt-1 text-sm">
              Your environmental report has been delivered
              for review.
            </p>

            {reportId && (
              <p className="mt-2 text-xs break-all">
                Reference: {reportId}
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
        >
          <AlertCircle className="mt-0.5 shrink-0" />

          <div>
            <p className="font-semibold">
              Submission unsuccessful
            </p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >

        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <ClipboardList className="text-emerald-700" size={20} />

          <h3 className="font-semibold text-slate-900">
            Report details
          </h3>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          <label className="block text-sm font-medium text-slate-700">
            Full name

            <input
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              value={form.name}
              onChange={(event) =>
                updateField('name', event.target.value)
              }
              placeholder="Enter your full name"
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Email address

            <input
              required
              type="email"
              maxLength={254}
              autoComplete="email"
              value={form.email}
              onChange={(event) =>
                updateField('email', event.target.value)
              }
              placeholder="you@example.com"
              className={inputClass}
            />
          </label>

        </div>

        <label className="block text-sm font-medium text-slate-700">
          Environmental issue category

          <select
            required
            value={form.category}
            onChange={(event) =>
              updateField('category', event.target.value)
            }
            className={inputClass}
          >
            <option value="">Select a category</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Incident location

          <div className="relative">
            <MapPin
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              required
              minLength={3}
              maxLength={150}
              value={form.location}
              onChange={(event) =>
                updateField('location', event.target.value)
              }
              placeholder="e.g. Ikeja, Lagos State"
              className={`${inputClass} pl-10`}
            />
          </div>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Describe the incident

          <textarea
            required
            minLength={20}
            maxLength={1000}
            rows={5}
            value={form.description}
            onChange={(event) =>
              updateField('description', event.target.value)
            }
            placeholder="Describe what happened, when you observed it and how it affects the surrounding environment..."
            className={`${inputClass} resize-y`}
          />

          <span className="mt-1 block text-right text-xs text-slate-400">
            {form.description.length}/1000 characters
          </span>
        </label>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs leading-5 text-slate-500">
            Please provide accurate information. Submitted
            reports are user-provided observations and are
            not automatically verified environmental warnings.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-slate-400">
            All fields are required.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Sending report...
              </>
            ) : (
              <>
                <Send size={17} />
                Submit Environmental Report
              </>
            )}
          </button>

        </div>

      </form>

    </div>
  );
}
