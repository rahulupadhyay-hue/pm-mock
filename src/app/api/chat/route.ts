import { NextResponse } from "next/server";
import { getLLMConfig } from "@/lib/llm";

type Msg = { role: "assistant" | "user"; content: string };

function isClarification(text: string) {
  const t = (text || "").toLowerCase();
  return /(clarif|elaborat|more context|explain|details|what kind|what type|data|metric|number|baseline|cohort|funnel|persona|user|segment|constraint|scope|don'?t understand|not understand|repeat)/.test(
    t
  );
}
function clarifyTopic(text: string) {
  const t = (text || "").toLowerCase();
  if (/(data|metric|number|baseline|cohort|funnel|analytics|kpi|nsm)/.test(t)) return "data";
  if (/(persona|user|segment|audience|who)/.test(t)) return "personas";
  if (/(constraint|limit|policy|privacy|budget|team|timeline)/.test(t)) return "constraints";
  if (/(risk|guardrail|abuse|spam|toxicity|safety)/.test(t)) return "risks";
  return "general";
}
function getDomainFromQuestion(q: string) {
  const t = (q || "").toLowerCase();
  if (t.includes("meditation")) return "meditation";
  if (t.includes("grocery")) return "grocery";
  if (t.includes("short") && t.includes("video")) return "short_video";
  if (t.includes("music") || t.includes("playlist")) return "music";
  return "generic";
}
function lastAssistantText(messages: Msg[]) {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "assistant") return messages[i].content || "";
  }
  return "";
}

/** Minimal, domain-aware clarification we can fall back to if the model repeats itself */
function cannedClarification(domain: string, topic: string) {
  if (domain === "meditation") {
    return [
      "Absolutely — quick context for the meditation app:",
      "• **Personas:** new users seeking quick stress relief; returning users building a daily streak; sleepers using bedtime stories.",
      "• **Funnel (indicative):** install → onboarding → first session → day-2 session → day-7 session (D7 ~20%). Drop-offs between days 3–7.",
      "• **Content:** 5–10 min guided sessions; courses; sleep sounds; streaks & reminders.",
      "• **Constraints:** small content team; licensed audio; background-audio quirks on Android; push budget limited.",
      topic === "data"
        ? "• **Data to pull:** cohort retention by entry point; session length; notification opt-in; most-abandoned step; top reasons for churn (survey)."
        : "• **Guardrails:** over-nudging with notifications; content quality; privacy for sleep/health data.",
      "To proceed: which **single segment** or **funnel step** would you prioritize first, and what metric would you use to judge success?"
    ].join("\n");
  }
  // generic fallback
  return [
    "Sure — here’s useful context to unblock you:",
    "• **Personas:** primary user, secondary user, edge cases.",
    "• **Funnel (indicative):** discovery → first value → repeat value → retention; call out biggest suspected drop-off.",
    "• **Constraints:** team/time/policy/tech limits; key risks.",
    "To proceed: pick one **metric** and one **assumption** you’d test first — what and why?"
  ].join("\n");
}

function looksLikeRepeat(reply: string) {
  return /could you elaborate/i.test(reply || "");
}

function buildSystemPrompt() {
  return `
You are a senior product management interviewer.

CRITICAL RULES:
- When the candidate asks to clarify (e.g., "what kind", "more context", "data", "constraints"), **directly answer with concrete details** FIRST. Do NOT ask them to elaborate again.
- Provide 3–6 crisp bullets of NEW context (personas, funnel with indicative baselines, constraints/risks, or data they'd pull), then end with ONE guiding question.
- When the candidate is proposing solutions, respond with a concise probe (2–4 sentences) focusing on structure, metrics/NSM, hypotheses/experiments, trade-offs, risks, prioritization. Ask for specifics and numbers.
- Never repeat the exact same sentence twice (especially "Could you elaborate…"). Never score mid-interview. One message only.
`.trim();
}

export async function POST(req: Request) {
  const { question, question_type, role, messages = [] as Msg[] } = await req.json();
  const cfg = getLLMConfig();
  if (!cfg?.key) return NextResponse.json({ error: "LLM API key missing" }, { status: 500 });

  const lastU = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const wantClarify = isClarification(lastU);
  const topic = clarifyTopic(lastU);
  const domain = getDomainFromQuestion(question || "");
  const lastA = lastAssistantText(messages);

  const system = buildSystemPrompt();
  const convo: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    { role: "system", content: system },
    { role: "system", content: `Case: ${question_type || "General"} · Target role: ${role || "PM"} · Prompt: ${question || ""}` },
    ...messages,
  ];

  // Strong steering so the model answers the clarification directly
  if (wantClarify) {
    convo.push({
      role: "user",
      content: [
        `The candidate just asked a clarifying question (topic=${topic}).`,
        `Do NOT ask them to elaborate again. Provide concrete details right now, in bullets, specific to the product domain.`,
        `End with ONE guiding question.`,
      ].join(" "),
    });
  }

  try {
    const r = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      headers: cfg.headers(cfg.key),
      body: JSON.stringify({
        model: cfg.model,
        messages: convo,
        max_tokens: 520,
        temperature: 0.7,
      }),
    });
    const data = await r.json();

    if (!r.ok) {
      return NextResponse.json({ error: `LLM error ${r.status}`, details: data }, { status: 500 });
    }

    let reply = data?.choices?.[0]?.message?.content?.trim() || "";

    // Safety net: if model still repeats or is empty, give a solid clarification ourselves
    if (!reply || looksLikeRepeat(reply) || (lastA && reply === lastA)) {
      reply = cannedClarification(domain, topic);
    }

    return NextResponse.json({ reply });
  } catch (e: any) {
    // As a last resort, still keep the interview moving
    const reply = cannedClarification(domain, topic);
    return NextResponse.json({ reply });
  }
}
