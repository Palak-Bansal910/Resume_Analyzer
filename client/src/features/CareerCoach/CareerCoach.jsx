import { Bot, Send, Zap } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";

const SUGGESTED = ["Why is my score low?", "What should I learn next?", "How do I pass the recruiter scan?"];
const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

async function postCoachStream(resumeId, message, onToken) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE_URL}/intelligence/${resumeId}/coach/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ message })
  });

  if (!res.ok || !res.body) {
    if (res.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    throw new Error("stream_failed");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";

    for (const block of parts) {
      const line = block.trim();
      if (!line.startsWith("data:")) continue;
      const json = line.replace(/^data:\s*/, "");
      try {
        const payload = JSON.parse(json);
        if (payload.token) {
          full += payload.token;
          onToken(full);
        }
        if (payload.done && payload.full) {
          full = payload.full;
          onToken(full);
        }
      } catch {
        /* ignore malformed chunk */
      }
    }
  }

  return full.trim();
}

export default function CareerCoach({ resumeId }) {
  const [message, setMessage] = useState("What should I learn next?");
  const [thread, setThread] = useState([]);
  const [loading, setLoading] = useState(false);
  const [useStream, setUseStream] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      const { data } = await api.get(`/intelligence/${resumeId}/chat/history`);
      const mapped =
        data.messages?.map((m) => ({
          role: m.role === "user" ? "user" : "coach",
          text: m.content
        })) || [];
      setThread(mapped);
    } catch {
      setThread([]);
    }
  }, [resumeId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const ask = async (prompt = message) => {
    if (!prompt.trim()) return;
    const text = prompt.trim();
    setLoading(true);

    if (useStream) {
      setThread((items) => [
        ...items,
        { role: "user", text },
        { role: "coach", text: "", streaming: true }
      ]);
      try {
        let latest = "";
        await postCoachStream(resumeId, text, (full) => {
          latest = full;
          setThread((items) => {
            const next = [...items];
            const last = next.length - 1;
            if (last >= 0 && next[last].role === "coach") {
              next[last] = { role: "coach", text: full, streaming: true };
            }
            return next;
          });
        });
        setThread((items) => {
          const next = [...items];
          const last = next.length - 1;
          if (last >= 0 && next[last].role === "coach") {
            next[last] = {
              role: "coach",
              text: latest || "…",
              prompts: SUGGESTED,
              streaming: false
            };
          }
          return next;
        });
      } catch {
        setThread((items) => {
          if (items.length < 2) return items;
          const next = [...items];
          next.pop();
          next.pop();
          return next;
        });
        try {
          const { data } = await api.post(`/intelligence/${resumeId}/coach`, { message: text });
          setThread((items) => [
            ...items,
            { role: "user", text },
            { role: "coach", text: data.reply.answer, prompts: data.reply.suggestedPrompts || SUGGESTED }
          ]);
        } catch {
          setThread((items) => [
            ...items,
            { role: "user", text },
            {
              role: "coach",
              text: "Coach temporarily unavailable. Try again in a moment.",
              prompts: SUGGESTED
            }
          ]);
        }
      }
    } else {
      setThread((items) => [...items, { role: "user", text }]);
      try {
        const { data } = await api.post(`/intelligence/${resumeId}/coach`, { message: text });
        setThread((items) => [
          ...items,
          { role: "coach", text: data.reply.answer, prompts: data.reply.suggestedPrompts || SUGGESTED }
        ]);
      } catch {
        setThread((items) => [
          ...items,
          {
            role: "coach",
            text: "Coach temporarily unavailable. Try again in a moment.",
            prompts: SUGGESTED
          }
        ]);
      }
    }

    setMessage("");
    setLoading(false);
  };

  return (
    <section className="glass-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-mint/20 text-emerald-700 dark:text-mint">
            <Bot size={20} />
          </span>
          <div>
            <p className="text-sm text-ink/55 dark:text-white/55">Context-aware AI Career Coach</p>
            <h2 className="text-2xl font-bold">Ask the resume brain</h2>
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-ink/60 dark:text-white/60">
          <input checked={useStream} onChange={(e) => setUseStream(e.target.checked)} type="checkbox" />
          <Zap size={14} />
          Stream (SSE)
        </label>
      </div>
      <div className="mt-4 max-h-72 space-y-3 overflow-auto">
        {thread.length === 0 && <p className="text-sm text-ink/55 dark:text-white/55">Try: Why is my score low?</p>}
        {thread.map((item, index) => (
          <div
            className={`rounded-lg p-3 text-sm ${
              item.role === "user" ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-mint/15"
            }`}
            key={`${item.role}-${index}`}
          >
            {item.streaming && !item.text ? (
              <span className="animate-pulse text-ink/50 dark:text-white/50">Thinking…</span>
            ) : (
              item.text
            )}
            {item.prompts && !item.streaming && (
              <div className="mt-2 flex flex-wrap gap-2">
                {item.prompts.map((p) => (
                  <button
                    className="rounded-lg bg-white px-2 py-1 text-xs text-ink dark:bg-ink dark:text-white"
                    key={p}
                    onClick={() => ask(p)}
                    type="button"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <input className="input" value={message} onChange={(event) => setMessage(event.target.value)} />
        <button className="btn-primary px-3" disabled={loading} onClick={() => ask()} type="button">
          <Send size={18} />
        </button>
      </div>
    </section>
  );
}
