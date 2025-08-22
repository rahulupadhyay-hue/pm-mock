"use client";

import { useEffect, useRef, useState } from "react";

// Web Speech API types
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognition, ev: Event) => any) | null;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

type Question = { question: string; question_type: string; opener?: string };
type Message = { role: "assistant" | "user"; content: string };

function Countdown({ minutes = 30, onEnd }: { minutes?: number; onEnd: () => void }) {
  const [sec, setSec] = useState(minutes * 60);
  useEffect(() => {
    if (sec <= 0) {
      onEnd();
      return;
    }
    const id = setInterval(() => setSec((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [sec, onEnd]);
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return <div className="text-lg md:text-xl font-semibold tabular-nums">{m}:{s}</div>;
}

export default function CasePage() {
  // ---------- state you were missing ----------
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState<Question | null>(null);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [ended, setEnded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [botThinking, setBotThinking] = useState(false);
  const [role, setRole] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // fetch target role (for tailoring)
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setRole(d?.target_role || null))
      .catch(() => {});
  }, []);

  // load question (now returns opener too)
  useEffect(() => {
    fetch("/api/question", { method: "POST" })
      .then(async (r) => {
        if (!r.ok) {
          const e = await r.json().catch(() => ({}));
          throw new Error(e?.error || `Question API error (${r.status})`);
        }
        return r.json();
      })
      .then((d) => {
        const question = d.question || "Design an MVP for commuters.";
        const question_type = d.question_type || "Product Design";
        const opener =
          d.opener ||
          `[${question_type}] ${question}\n\nFeel free to ask clarifying questions before you outline your approach.`;
        setQ({ question, question_type, opener });
        setMsgs([{ role: "assistant", content: opener }]);
      })
      .catch((err) => {
        setMsgs([
          {
            role: "assistant",
            content:
              `⚠️ Failed to load case: ${err?.message || err}. Check your /api/question route and OPENAI_API_KEY.`,
          },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  // autoscroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, botThinking]);

  // ---------- send with error surfacing ----------
  async function send() {
    if (!input.trim() || !q) return;
    const userMsg: Message = { role: "user", content: input.trim() };
    setMsgs((m) => [...m, userMsg]);
    setInput("");

    try {
      setBotThinking(true);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q.question,
          question_type: q.question_type,
          role,
          messages: [...msgs, userMsg],
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = err?.error
          ? `⚠️ Chat error: ${err.error}`
          : `⚠️ Chat error (${res.status})`;
        setMsgs((m) => [...m, { role: "assistant", content: msg }]);
        return;
      }

      const data = await res.json();
      const ai: Message = { role: "assistant", content: data.reply || "…" };
      setMsgs((m) => [...m, ai]);
    } catch (e: any) {
      setMsgs((m) => [
        ...m,
        { role: "assistant", content: `⚠️ Network error: ${e?.message || e}` },
      ]);
    } finally {
      setBotThinking(false);
    }
  }

  function endCase() {
    setEnded(true);
    const payload = {
      question: q?.question,
      question_type: q?.question_type,
      transcript: msgs,
      answer: msgs
        .filter((m) => m.role === "user")
        .map((m) => m.content)
        .join("\n\n"),
      duration_seconds: 1800,
    };
    sessionStorage.setItem("eval_payload", JSON.stringify(payload));
    window.location.href = "/evaluate";
  }

  // Voice mode (Chrome)
  function toggleVoice() {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SR: any =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert("Voice mode not supported on this browser. Try Chrome.");
      return;
    }
    const rec: SpeechRecognition = new SR();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = true;
    rec.onresult = (e: SpeechRecognitionEvent) => {
      let transcript = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      setInput(transcript);
    };
    rec.onend = () => setIsRecording(false);
    rec.onerror = () => setIsRecording(false);
    recognitionRef.current = rec;
    rec.start();
    setIsRecording(true);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="text-sm text-slate-600">
          {q && (
            <>
              Type: <b>{q.question_type}</b>
              {role ? (
                <>
                  {" "}
                  · Role: <b>{role}</b>
                </>
              ) : null}
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleVoice}
            className={`rounded-lg px-3 py-2 border ${
              isRecording
                ? "bg-rose-50 border-rose-200 text-rose-700"
                : "bg-white hover:bg-slate-50"
            }`}
          >
            {isRecording ? "Stop Voice" : "Voice Mode"}
          </button>
          <Countdown minutes={30} onEnd={endCase} />
          <button
            onClick={endCase}
            className="rounded-lg px-4 py-2 border bg-white hover:bg-slate-50"
          >
            End Case
          </button>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-4 h-[62vh] overflow-y-auto shadow-sm">
        {loading && <div>Loading case…</div>}
        {!loading &&
          msgs.map((m, i) => (
            <div
              key={i}
              className={`mb-3 ${m.role === "user" ? "text-right" : "text-left"}`}
            >
              <div
                className={`inline-block px-3 py-2 rounded-2xl ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 border border-slate-200 text-slate-900"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
        {botThinking && (
          <div className="text-left mb-3">
            <div className="inline-block px-3 py-2 rounded-2xl bg-slate-100 border border-slate-200 italic text-slate-500">
              Interviewer is typing…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2">
        <textarea
          className="flex-1 border rounded-xl p-3 h-28 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
          placeholder="Speak (voice mode) or type your answer…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={ended}
        />
        <button
          onClick={send}
          disabled={ended}
          className="h-28 w-32 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
        >
          Send
        </button>
      </div>
    </main>
  );
}
