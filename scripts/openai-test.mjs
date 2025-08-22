// node >=18
const key = process.env.OPENAI_API_KEY;
if (!key) { console.error("No OPENAI_API_KEY in env"); process.exit(1); }

const r = await fetch("https://api.openai.com/v1/chat/completions", {
  method: "POST",
  headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: "Say 'pong' only." }],
    max_tokens: 10,
    temperature: 0.2
  })
});
const data = await r.json();
console.log("status:", r.status);
console.log("body:", JSON.stringify(data, null, 2));
