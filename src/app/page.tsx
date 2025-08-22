export default function Home() {
  return (
    <main>
      <section className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/60 to-white" />
        <div className="relative mx-auto max-w-6xl px-4 py-24">
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Master Your PM Interviews
            </h1>
            <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Practice product management interviews with AI-powered feedback.
              Track your progress, improve your answers, and land your dream PM role with confidence.
            </p>
            <a
              href="/start"
              className="inline-flex items-center justify-center rounded-lg px-6 py-3 bg-indigo-600 text-white hover:bg-indigo-700 transition"
            >
              Start Practicing
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12 grid md:grid-cols-3 gap-6">
        {[
          { title: "Timed Cases", desc: "Realistic prompts with a strict countdown." },
          { title: "AI Follow-ups", desc: "Dynamic interviewer that probes & challenges." },
          { title: "Voice Mode", desc: "Answer verbally—no typing needed." },
        ].map((c) => (
          <div key={c.title} className="rounded-xl border bg-white p-6 shadow-sm">
            <h3 className="font-semibold mb-2">{c.title}</h3>
            <p className="text-slate-600 text-sm">{c.desc}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
