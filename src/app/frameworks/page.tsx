export default function FrameworksPage() {
  const frameworks = [
    {
      name: "CIRCLES Method",
      description: "Comprehensive framework for product design questions",
      steps: [
        "Comprehend the situation",
        "Identify the customer",
        "Report the customer's needs",
        "Cut through prioritization",
        "List solutions",
        "Evaluate trade-offs",
        "Summarize recommendation"
      ]
    },
    {
      name: "AARRR Metrics",
      description: "Growth framework for measuring product success",
      steps: [
        "Acquisition - How users find you",
        "Activation - First positive experience",
        "Retention - Users come back",
        "Referral - Users recommend you",
        "Revenue - Monetization success"
      ]
    },
    {
      name: "ICE Scoring",
      description: "Prioritization framework for features and initiatives",
      steps: [
        "Impact - How much will this move the needle?",
        "Confidence - How sure are we about our estimates?",
        "Effort - How much work will this require?"
      ]
    },
    {
      name: "RICE Scoring",
      description: "Enhanced prioritization with reach consideration",
      steps: [
        "Reach - How many users will this affect?",
        "Impact - How much will this move the needle?",
        "Confidence - How sure are we about our estimates?",
        "Effort - How much work will this require?"
      ]
    },
    {
      name: "North Star Framework",
      description: "Aligning teams around a single success metric",
      steps: [
        "Identify your product's core value",
        "Choose a metric that reflects that value",
        "Ensure it's actionable and measurable",
        "Align all teams around this metric"
      ]
    }
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          PM Frameworks & Methodologies
        </h1>
        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
          Master these essential frameworks to excel in product management interviews and real-world scenarios.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {frameworks.map((framework) => (
          <div key={framework.name} className="border rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold mb-3 text-indigo-700">
              {framework.name}
            </h3>
            <p className="text-slate-600 mb-4">
              {framework.description}
            </p>
            <div className="space-y-2">
              {framework.steps.map((step, index) => (
                <div key={index} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </span>
                  <span className="text-sm text-slate-700">{step}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <a 
          href="/practice" 
          className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          Start Practicing
        </a>
      </div>
    </main>
  );
}
  