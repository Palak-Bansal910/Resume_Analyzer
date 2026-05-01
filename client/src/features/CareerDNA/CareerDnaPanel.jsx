import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer
} from "recharts";

export default function CareerDnaPanel({ dna }) {
  if (!dna) return null;

  return (
    <section className="panel p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-ink/55 dark:text-white/55">Career DNA</p>
          <h2 className="text-2xl font-bold">{dna.archetype}</h2>
          <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-mint">
            {dna.careerLevel} · Badge {dna.badgeScore}
          </p>
        </div>
        <span className="rounded-lg bg-mint/20 px-3 py-1 text-sm font-bold text-emerald-800 dark:text-mint">
          DNA
        </span>
      </div>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={dna.traits}>
            <PolarGrid />
            <PolarAngleAxis dataKey="trait" />
            <Radar dataKey="score" fill="#35c99f" fillOpacity={0.35} stroke="#35c99f" />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <InsightList title="Hidden strengths" items={dna.hiddenStrengths} />
        <InsightList title="Risk areas" items={dna.riskAreas} />
      </div>
    </section>
  );
}

function InsightList({ title, items }) {
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      <div className="mt-2 space-y-2">
        {items.map((item) => (
          <p className="rounded-lg bg-ink/5 p-2 text-sm dark:bg-white/5" key={item}>
            {item}
          </p>
        ))}
      </div>
    </div>
  );
}
