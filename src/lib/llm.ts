export function getLLMConfig() {
  const provider = process.env.LLM_PROVIDER || "openai";
  if (provider === "groq") {
    return {
      provider: "groq",
      baseUrl: process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1",
      key: process.env.GROQ_API_KEY || process.env.LLM_API_KEY,
      model: process.env.LLM_MODEL || "llama-3.3-70b-versatile",
      headers: (k: string) => ({ Authorization: `Bearer ${k}`, "Content-Type": "application/json" }),
    };
  }
  
  if (provider === "openrouter") {
    return {
      provider: "openrouter",
      baseUrl: process.env.LLM_BASE_URL || "https://openrouter.ai/api/v1",
      key: process.env.OPENROUTER_API_KEY || process.env.LLM_API_KEY,
      model: process.env.LLM_MODEL || "anthropic/claude-3.5-sonnet",
      headers: (k: string) => ({ Authorization: `Bearer ${k}`, "Content-Type": "application/json" }),
    };
  }
  
  // Default to OpenAI
  return {
    provider: "openai",
    baseUrl: process.env.LLM_BASE_URL || "https://api.openai.com/v1",
    key: process.env.OPENAI_API_KEY || process.env.LLM_API_KEY,
    model: process.env.LLM_MODEL || "gpt-4o-mini",
    headers: (k: string) => ({ Authorization: `Bearer ${k}`, "Content-Type": "application/json" }),
  };
}
  