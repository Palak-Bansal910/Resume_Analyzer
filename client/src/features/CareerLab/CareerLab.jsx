import { Sparkles } from "lucide-react";
import { useState } from "react";
import api from "../../services/api";

export default function CareerLab({ resumeId, overview }) {
  const [skill, setSkill] = useState("React");
  const [line, setLine] = useState("");
  const [evolution, setEvolution] = useState(null);
  const [rewrite, setRewrite] = useState(null);

  const simulateSkill = async () => {
    const { data } = await api.post(`/intelligence/${resumeId}/skill-evolution`, { skill });
    setEvolution(data.evolution);
  };

  const rewriteLine = async () => {
    const { data } = await api.post(`/intelligence/${resumeId}/rewrite-line`, { line });
    setRewrite(data.rewrite);
  };

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="panel p-5">
        <p className="text-sm text-ink/55 dark:text-white/55">Skill Evolution Engine</p>
        <h2 className="text-2xl font-bold">What if I learn...</h2>
        <div className="mt-4 flex gap-2">
          <input className="input" value={skill} onChange={(event) => setSkill(event.target.value)} />
          <button className="btn-primary" onClick={simulateSkill} type="button">Simulate</button>
        </div>
        {evolution && (
          <div className="mt-4 rounded-lg bg-mint/15 p-4">
            <p className="text-3xl font-bold">+{evolution.scoreLift}%</p>
            <p className="text-sm">Projected score: {evolution.projectedScore}%</p>
            <p className="mt-2 text-sm">{evolution.recommendation}</p>
            {!!evolution.unlockedRoles.length && <p className="mt-2 text-sm font-semibold">Unlocked: {evolution.unlockedRoles.join(", ")}</p>}
          </div>
        )}
      </div>

      <div className="panel p-5">
        <p className="text-sm text-ink/55 dark:text-white/55">Real-time Resume Rewriter</p>
        <h2 className="text-2xl font-bold">Click-line optimizer</h2>
        <textarea className="input mt-4 min-h-24" value={line} onChange={(event) => setLine(event.target.value)} placeholder="Paste one resume bullet..." />
        <button className="btn-primary mt-3" disabled={line.length < 8} onClick={rewriteLine} type="button">
          <Sparkles size={18} />
          Rewrite
        </button>
        {rewrite && (
          <div className="mt-4 space-y-2 text-sm">
            <p className="rounded-lg bg-coral/10 p-3"><strong>Before:</strong> {rewrite.before}</p>
            <p className="rounded-lg bg-mint/15 p-3"><strong>After:</strong> {rewrite.after}</p>
            <p className="font-semibold">Estimated impact lift: +{rewrite.impactLift}%</p>
          </div>
        )}
      </div>

      <div className="panel p-5 lg:col-span-2">
        <p className="text-sm text-ink/55 dark:text-white/55">Recruiter Behavior Simulation</p>
        <h2 className="text-2xl font-bold">6-second scan</h2>
        <p className="mt-2 text-sm text-ink/60 dark:text-white/60">{overview?.recruiterScan?.firstImpression}</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <ScanList title="Noticed first" items={overview?.recruiterScan?.noticed || []} />
          <ScanList title="Ignored" items={overview?.recruiterScan?.ignored || []} />
        </div>
      </div>
    </section>
  );
}

function ScanList({ title, items }) {
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      <div className="mt-2 space-y-2">
        {items.map((item) => (
          <p className="rounded-lg border border-ink/10 p-2 text-sm dark:border-white/10" key={item.line}>
            {item.line}
            <span className="mt-1 block text-xs text-ink/50 dark:text-white/50">{item.reason}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
