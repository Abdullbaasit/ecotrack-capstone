export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-7xl animate-pulse px-4 py-8 sm:px-6"
      aria-label="Loading page"
      aria-busy="true"
    >
      <div className="mb-6 h-8 w-56 rounded-lg bg-slate-200" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-6 h-5 w-40 rounded bg-slate-200" />
          <div className="mb-4 h-20 rounded-xl bg-slate-100" />
          <div className="mb-4 ml-auto h-16 max-w-[70%] rounded-xl bg-emerald-100" />
          <div className="h-24 max-w-[80%] rounded-xl bg-slate-100" />
          <div className="mt-8 h-12 rounded-xl bg-slate-100" />
        </section>
        <aside className="space-y-4">
          <div className="h-28 rounded-2xl bg-slate-200" />
          <div className="h-40 rounded-2xl bg-slate-200" />
        </aside>
      </div>
      <p className="sr-only">Loading EcoTrack content…</p>
    </main>
  );
}
