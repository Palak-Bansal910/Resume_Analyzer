import { Bot, Send } from "lucide-react";
import { useState } from "react";
import api from "../../services/api";

export default function CareerCoach({ resumeId }) {
  const [message, setMessage] = useState("What should I learn next?");
  const [thread, setThread] = useState([]);
  const [loading, setLoading] = useState(false);

  const ask = async (prompt = message) => {
    if (!prompt.trim()) return;
    setLoading(true);
    setThread((items) => [...items, { role: "user", text: prompt }]);
    const { data } = await api.post(`/intelligence/${resumeId}/coach`, { message: prompt });
    setThread((items) => [...items, { role: "coach", text: data.reply.answer, prompts: data.reply.suggestedPrompts }]);
    setMessage("");
    setLoading(false);
  };

  return (
    <section className="panel p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-mint/20 text-emerald-700 dark:text-mint">
          <Bot size={20} />
        </span>
        <div>
          <p className="text-sm text-ink/55 dark:text-white/55">Context-aware AI Career Coach</p>
          <h2 className="text-2xl font-bold">Ask the resume brain</h2>
        </div>
      </div>
      <div className="mt-4 max-h-72 space-y-3 overflow-auto">
        {thread.length === 0 && <p className="text-sm text-ink/55 dark:text-white/55">Try: Why is my score low?</p>}
        {thread.map((item, index) => (
          <div className={`rounded-lg p-3 text-sm ${item.role === "user" ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-mint/15"}`} key={`${item.role}-${index}`}>
            {item.text}
            {item.prompts && (
              <div className="mt-2 flex flex-wrap gap-2">
                {item.prompts.map((prompt) => (
                  <button className="rounded-lg bg-white px-2 py-1 text-xs text-ink" key={prompt} onClick={() => ask(prompt)} type="button">
                    {prompt}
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
