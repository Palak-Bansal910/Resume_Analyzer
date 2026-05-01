import { ShieldAlert } from "lucide-react";
import ScoreRing from "../../components/ScoreRing";

export default function ATSInsightsPanel({ ats }) {
  if (!ats) return null;

  return (
    <section className="panel p-5">
      <div className="flex items-center gap-4">
        <ScoreRing score={ats.passProbability} size={112} />
        <div>
          <p className="text-sm text-ink/55 dark:text-white/55">ATS Simulation Engine</p>
          <h2 className="text-2xl font-bold">{ats.verdict}</h2>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">
            Keyword {ats.keywordScore}% · Evidence {ats.evidenceScore}% · Format {ats.formattingScore}%
          </p>
        </div>
      </div>
      <div className="mt-5 space-y-2">
        {ats.rejectionReasons.map((reason) => (
          <div className="flex gap-2 rounded-lg border border-coral/20 bg-coral/10 p-3 text-sm" key={reason}>
            <ShieldAlert className="shrink-0 text-coral" size={18} />
            <span>{reason}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
