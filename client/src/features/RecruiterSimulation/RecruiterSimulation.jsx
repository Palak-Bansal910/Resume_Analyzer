import { motion } from "framer-motion";
import { Eye } from "lucide-react";

export default function RecruiterSimulation({ recruiterScan }) {
  const heatmap = recruiterScan?.heatmap || [];

  if (!heatmap.length) {
    return null;
  }

  return (
    <section className="glass-panel relative overflow-hidden p-5">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-mint/10 via-transparent to-coral/10" />
      <div className="relative flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ink/10 text-ink dark:bg-white/10 dark:text-white">
          <Eye size={20} />
        </span>
        <div>
          <p className="text-sm text-ink/55 dark:text-white/55">Recruiter behavior simulation</p>
          <h2 className="text-2xl font-bold">6-second scan heatmap</h2>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">
            Attention {recruiterScan.attentionScore ?? "—"}% · Readability{" "}
            {recruiterScan.resumeReadabilityScore ?? "—"}%
          </p>
        </div>
      </div>

      <div className="relative mt-4 grid max-h-64 gap-2 overflow-auto sm:grid-cols-2">
        {heatmap.map((cell, index) => (
          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-lg border border-ink/10 bg-white/60 p-3 text-xs dark:border-white/10 dark:bg-white/[0.06]"
            initial={{ opacity: 0.6, scale: 0.98 }}
            key={`${cell.line}-${index}`}
            style={{
              boxShadow: `0 0 0 1px rgba(53,201,159,${0.15 + (cell.intensity / 100) * 0.55})`,
              background: `linear-gradient(135deg, rgba(53,201,159,${(cell.intensity / 100) * 0.22}) 0%, rgba(255,255,255,0.05) 100%)`
            }}
            transition={{ delay: index * 0.03 }}
          >
            <p className="font-semibold text-ink dark:text-white">{cell.intensity}% signal</p>
            <p className="mt-1 line-clamp-3 text-ink/75 dark:text-white/75">{cell.line}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
