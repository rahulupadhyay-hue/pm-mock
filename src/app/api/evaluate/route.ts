import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabaseServer";

export async function POST(req: Request) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { question, question_type, answer, transcript, duration_seconds } = await req.json();

  let result: any;
  if (!process.env.OPENAI_API_KEY) {
    // Heuristic fallback using user's concatenated answers
    const len = (answer || "").split(/\s+/).filter(Boolean).length;
    const hasStruct = /(first|second|third|step|outline|bullet|1\.)/i.test(answer || "");
    const hasMetrics = /(metric|kpi|dau|retention|conversion|north.?star|leading|lagging|cohort)/i.test(answer || "");
    const hasHyp = /(assume|hypothesis|experiment|A\/B|test|validate|counterfactual)/i.test(answer || "");

    const structured_thinking = Math.min(10, 4 + (hasStruct ? 3 : 0) + Math.min(3, Math.floor(len / 120)));
    const metric_reasoning = Math.min(10, 3 + (hasMetrics ? 4 : 0) + Math.min(3, Math.floor(len / 150)));
    const hypothesis_generation = Math.min(10, 3 + (hasHyp ? 4 : 0) + Math.min(3, Math.floor(len / 180)));
    const overall = Math.round((structured_thinking * 0.4 + metric_reasoning * 0.35 + hypothesis_generation * 0.25) * 10) / 10;

    result = {
      overall,
      structured_thinking,
      metric_reasoning,
      hypothesis_generation,
      notes: [
        hasStruct ? "Good outline—keep summaries tight." : "Add a brief 3-bullet outline up front.",
        hasMetrics ? "Nice metric framing." : "Tie decisions to 1–2 concrete metrics.",
        hasHyp ? "Clear validation path noted." : "State a testable hypothesis and how you’d validate it."
      ]
    };
  } else {
    const transcriptText = Array.isArray(transcript)
      ? transcript.map((m: any) => (m.role === "user" ? `User: ${m.content}` : `Interviewer: ${m.content}`)).join("\n")
      : (answer || "");

    const prompt = `
You are a senior PM interviewer. Evaluate the candidate based on the INTERVIEW TRANSCRIPT (not just a single answer).

Score 0–10 (one decimal) for:
- Structured Thinking
- Metric Reasoning
- Hypothesis Generation
Compute "overall" as: 40% structure, 35% metrics, 25% hypothesis.
Return JSON:
{
  "overall": number,
  "structured_thinking": number,
  "metric_reasoning": number,
  "hypothesis_generation": number,
  "notes": ["bullet", ...]
}

QUESTION: ${question}
TYPE: ${question_type}

INTERVIEW TRANSCRIPT:
${transcriptText}
`.trim();

    const r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4.1-mini", input: prompt, response_format: { type: "json_object" }, max_output_tokens: 380 })
    });
    const data = await r.json();
    try {
      result = data?.output ? JSON.parse(data.output[0]?.content[0]?.text || "{}") : JSON.parse(data?.output_text || "{}");
    } catch { result = null; }
    if (!result || typeof result.overall !== "number") {
      result = { overall: 6.5, structured_thinking: 6.5, metric_reasoning: 6.5, hypothesis_generation: 6.5, notes: ["Provide clearer structure and metrics."] };
    }
  }

  await supabase.from("attempts").insert({
    id: crypto.randomUUID(),
    user_id: user.id,
    question, question_type,
    answer,
    duration_seconds,
    scores: result
  });

  return NextResponse.json(result);
}
