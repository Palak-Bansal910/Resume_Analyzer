import { ArrowRight, FileText } from "lucide-react";
import { Link } from "react-router-dom";

export default function ResumeCard({ resume }) {
  return (
    <Link
      className="panel flex items-center justify-between gap-4 p-4 transition hover:-translate-y-0.5 hover:border-mint"
      to={`/results/${resume._id}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-skyglass text-ink dark:bg-mint/15 dark:text-mint">
          <FileText size={20} />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{resume.originalName}</p>
          <p className="text-sm text-ink/55 dark:text-white/55">
            {new Date(resume.createdAt).toLocaleString()} · {resume.score}% match
          </p>
        </div>
      </div>
      <ArrowRight className="shrink-0 text-ink/40 dark:text-white/40" size={18} />
    </Link>
  );
}
