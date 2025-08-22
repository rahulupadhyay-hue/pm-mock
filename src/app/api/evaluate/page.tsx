"use client";
import { useEffect, useState } from "react";

type Scores = {
  overall: number;
  structured_thinking: number;
  metric_reasoning: number;
  hypothesis_generation: number;
  notes: string[];
};

export default function EvaluatePage() {
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState<Scores | null>(null);

  useEffect(() => {
    const payloadStr = sessionStorage.getItem("eval_payload");
    if (!payloadStr) { window.location.href = "/practice"; return; }

    fetch("/api/evaluate", { method: "POST", headers: { "Content-Type": "application/json" }, body: payloadStr })
      .then((r) => r.json())
      .then(setScores)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10 text-center space-y-3">
        <h2 className="text-2xl font-semibold">Evaluating your responses, please be patient…</h2>
        <p className="text-slate-600">This usually takes a few seconds.</p>
      </main>
    );
  }

  if (!scores) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10 text-center">
        <p>Something went wrong. Please try again.</p>
        <a href="/practice" className="underline">Back</a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <h2 className="text-2xl font-semibold">Your Results</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <Metric label="Overall" value={scores.overall} />
        <Metric label="Structured Thinking" value={scores.structured_thinking} />
        <Metric label="Metric Reasoning" value={scores.metric_reasoning} />
        <Metric label="Hypothesis Generation" value={scores.hypothesis_generation} />
      </div>

      {scores.notes?.length ? (
        <div className="rounded-xl border bg-white p-4">
          <h3 className="font-semibold mb-2">Improvement Notes</h3>
          <ul className="list-disc pl-5 space-y-1 text-slate-700">
            {scores.notes.map((n, i) => <li key={i}>{n}</li>)}
          </ul>
        </div>
      ) : null}

      <a href="/practice" className="inline-block rounded-lg px-5 py-3 bg-indigo-600 text-white hover:bg-indigo-700">
        Do another case
      </a>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="text-sm text-slate-600">{label}</div>
      <div className="text-3xl font-bold">{value.toFixed(1)} <span className="text-slate-400 text-base">/ 10</span></div>
    </div>
  );
}
