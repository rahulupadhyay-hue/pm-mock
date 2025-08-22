import { NextResponse } from "next/server";

export async function GET() {
  const provider = process.env.LLM_PROVIDER || "openai";
  const baseUrl =
    provider === "groq" ? (process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1")
    : provider === "openrouter" ? (process.env.LLM_BASE_URL || "https://openrouter.ai/api/v1")
    : (process.env.LLM_BASE_URL || "https://api.openai.com/v1");

  const model =
    process.env.LLM_MODEL ||
    (provider === "groq" ? "llama-3.1-70b-versatile"
    : provider === "openrouter" ? "meta-llama/llama-3.1-70b-instruct:free"
    : "gpt-4o-mini");

  const key =
    provider === "groq" ? (process.env.GROQ_API_KEY || process.env.LLM_API_KEY)
    : provider === "openrouter" ? (process.env.OPENROUTER_API_KEY || process.env.LLM_API_KEY)
    : process.env.OPENAI_API_KEY;

  if (!key) return NextResponse.json({ ok: false, where: "env", msg: "Missing API key for selected provider", provider }, { status: 500 });

  // required headers per provider
  const headers: Record<string, string> = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  if (provider === "openrouter") {
    headers["HTTP-Referer"] = process.env.OPENROUTER_SITE || "http://localhost:3000";
    headers["X-Title"] = process.env.OPENROUTER_TITLE || "pm-mock";
  }

  const url = `${baseUrl}/chat/completions`;
  let resp; let data;
  try {
    resp = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Say 'pong' only." }],
        max_tokens: 6,
        temperature: 0.1
      })
    });
    data = await resp.json();
  } catch (e: any) {
    return NextResponse.json({ ok: false, where: "network", error: String(e?.message || e), provider, baseUrl, model }, { status: 500 });
  }

  return NextResponse.json({
    ok: resp.ok,
    status: resp.status,
    provider, baseUrl, model,
    preview: JSON.stringify(data).slice(0, 500)
  }, { status: resp.ok ? 200 : 500 });
}
