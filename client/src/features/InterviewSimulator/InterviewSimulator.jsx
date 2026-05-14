import { Mic, Send, Timer, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

const SCORE_KEYS = ["confidence", "clarity", "technicalAccuracy", "communicationQuality", "overall"];

export default function InterviewSimulator({ resumeId }) {
  const [stressMode, setStressMode] = useState(false);
  const [interview, setInterview] = useState(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const current = interview?.questions?.[index];
  const speechSupported = useMemo(() => "webkitSpeechRecognition" in window || "SpeechRecognition" in window, []);

  useEffect(() => {
    if (!interview) return;
    setSeconds(interview.timePerQuestion);
    const timer = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [interview, index]);

  const start = async () => {
    setLoading(true);
    const { data } = await api.post(`/intelligence/${resumeId}/interview/start`, { stressMode });
    setInterview(data.interview);
    setIndex(0);
    setAnswer("");
    setEvaluation(null);
    setLoading(false);
  };

  const score = async () => {
    if (!answer.trim() || !current) return;
    setLoading(true);
    const { data } = await api.post(`/intelligence/${resumeId}/interview/answer`, {
      question: current.question,
      answer
    });
    setEvaluation(data.evaluation);
    setLoading(false);
  };

  const listen = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      setAnswer((value) => `${value} ${event.results[0][0].transcript}`.trim());
    };
    recognition.start();
  };

  return (
    <section className="glass-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-ink/55 dark:text-white/55">AI Interview Simulator</p>
          <h2 className="text-2xl font-bold">Real-time hiring loop</h2>
        </div>
        <label className="flex items-center gap-2 rounded-lg border border-ink/10 px-3 py-2 text-sm font-semibold dark:border-white/10">
          <input checked={stressMode} onChange={(event) => setStressMode(event.target.checked)} type="checkbox" />
          <Zap size={16} />
          Stress mode
        </label>
      </div>

      {!interview ? (
        <button className="btn-primary mt-5" disabled={loading} onClick={start} type="button">
          Start interview
        </button>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="rounded-lg bg-ink p-5 text-white dark:bg-white dark:text-ink">
            <div className="mb-2 flex items-center gap-2 text-sm">
              <Timer size={16} />
              {seconds}s · Question {index + 1}/{interview.questions.length}
            </div>
            <p className="text-xl font-bold">{current.question}</p>
          </div>
          <textarea
            className="input min-h-32"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="Type your answer or use voice input..."
          />
          <div className="flex flex-wrap gap-2">
            {speechSupported && (
              <button className="btn-secondary" onClick={listen} type="button">
                <Mic size={18} />
                Voice
              </button>
            )}
            <button className="btn-primary" disabled={loading || answer.length < 10} onClick={score} type="button">
              <Send size={18} />
              Score answer
            </button>
            <button
              className="btn-secondary"
              disabled={index >= interview.questions.length - 1}
              onClick={() => {
                setIndex((value) => value + 1);
                setAnswer("");
                setEvaluation(null);
              }}
              type="button"
            >
              Next
            </button>
          </div>
          {evaluation && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {SCORE_KEYS.map((key) => (
                  <div className="rounded-lg bg-ink/5 p-3 dark:bg-white/5" key={key}>
                    <p className="text-sm capitalize text-ink/55 dark:text-white/55">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </p>
                    <p className="text-2xl font-bold">{evaluation[key] ?? "—"}%</p>
                  </div>
                ))}
              </div>
              {typeof evaluation.interviewScore === "number" && (
                <p className="text-sm font-semibold text-ink/70 dark:text-white/70">
                  Interview score: {evaluation.interviewScore}%
                </p>
              )}
              <div>
                {evaluation.feedback?.map((item) => (
                  <p className="mt-2 rounded-lg border border-ink/10 p-2 text-sm dark:border-white/10" key={item}>
                    {item}
                  </p>
                ))}
              </div>
              {evaluation.suggestedImprovements?.length ? (
                <div>
                  <p className="text-sm font-semibold text-ink/60 dark:text-white/60">Suggested improvements</p>
                  {evaluation.suggestedImprovements.map((item) => (
                    <p className="mt-1 rounded-lg bg-mint/10 p-2 text-sm dark:bg-mint/15" key={item}>
                      {item}
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
