'use client';

import { useEffect, useState } from 'react';

interface EvaluationResult {
  overall: number;
  structured_thinking: number;
  metric_reasoning: number;
  hypothesis_generation: number;
  notes: string[];
}

export default function EvaluatePage() {
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get evaluation data from session storage
    const payload = sessionStorage.getItem('eval_payload');
    if (payload) {
      try {
        const data = JSON.parse(payload);
        // For now, show a mock evaluation
        // Later you can integrate with the actual evaluation API
        setResult({
          overall: 7.2,
          structured_thinking: 7.5,
          metric_reasoning: 6.8,
          hypothesis_generation: 7.3,
          notes: [
            "Good structure with clear problem breakdown",
            "Consider adding more specific metrics and KPIs",
            "Strong hypothesis generation and testing approach",
            "Work on quantifying impact and effort estimates"
          ]
        });
      } catch (error) {
        console.error('Failed to parse evaluation data:', error);
      }
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="text-center">
          <div className="text-2xl font-semibold mb-4">Evaluating your interview...</div>
          <div className="text-slate-600">Please wait while we analyze your responses.</div>
        </div>
      </main>
    );
  }

  if (!result) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="text-center">
          <div className="text-2xl font-semibold mb-4">No evaluation data found</div>
          <div className="text-slate-600 mb-6">Please complete an interview first.</div>
          <a 
            href="/practice" 
            className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Start Practice
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Interview Evaluation
        </h1>
        <p className="text-xl text-slate-600">
          Here's how you performed in your PM interview
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="text-center p-6 border rounded-xl bg-white shadow-sm">
          <div className="text-4xl font-bold text-indigo-600 mb-2">
            {result.overall}/10
          </div>
          <div className="text-lg font-semibold text-slate-700">Overall Score</div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center p-3 border rounded-lg">
            <span className="font-medium">Structured Thinking</span>
            <span className="text-lg font-semibold text-indigo-600">{result.structured_thinking}/10</span>
          </div>
          <div className="flex justify-between items-center p-3 border rounded-lg">
            <span className="font-medium">Metric Reasoning</span>
            <span className="text-lg font-semibold text-indigo-600">{result.metric_reasoning}/10</span>
          </div>
          <div className="flex justify-between items-center p-3 border rounded-lg">
            <span className="font-medium">Hypothesis Generation</span>
            <span className="text-lg font-semibold text-indigo-600">{result.hypothesis_generation}/10</span>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-xl p-6 shadow-sm">
        <h3 className="text-xl font-semibold mb-4">Feedback & Recommendations</h3>
        <ul className="space-y-3">
          {result.notes.map((note, index) => (
            <li key={index} className="flex items-start gap-3">
              <span className="flex-shrink-0 w-2 h-2 bg-indigo-500 rounded-full mt-2"></span>
              <span className="text-slate-700">{note}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-12 text-center space-x-4">
        <a 
          href="/practice" 
          className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          Practice Again
        </a>
        <a 
          href="/frameworks" 
          className="inline-block px-6 py-3 border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 transition"
        >
          Study Frameworks
        </a>
      </div>
    </main>
  );
}
