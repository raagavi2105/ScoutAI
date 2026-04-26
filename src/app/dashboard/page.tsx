import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 pb-10 pt-28 text-slate-100">
      <div className="glass-panel rounded-3xl p-8">
        <h1 className="hero-title text-3xl font-semibold">Recruiter Dashboard</h1>
        <p className="mt-2 text-slate-300">
          The full live dashboard is available on the home page, including JD parsing, ranking, explainability, and copilot.
        </p>
        <Link
          href="/"
          className="neon-outline mt-5 inline-block rounded-xl bg-white px-4 py-2 font-medium text-slate-950 transition hover:-translate-y-0.5"
        >
          Open Live Talent Scout
        </Link>
      </div>
    </main>
  );
}

