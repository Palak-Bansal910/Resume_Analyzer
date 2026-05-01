import { BrainCircuit, Download, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import ScoreRing from "../components/ScoreRing";
import api from "../services/api";

export default function Results() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/resume/${id}`);
        setResume(data.resume);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load results");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const exportPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("AI Resume Analysis", 14, 18);
    doc.setFontSize(12);
    doc.text(`Resume: ${resume.originalName}`, 14, 32);
    doc.text(`Score: ${resume.score}%`, 14, 42);
    doc.text("Suggestions:", 14, 58);
    resume.suggestions.forEach((item, index) => {
      doc.text(`${index + 1}. ${item}`, 18, 70 + index * 10, { maxWidth: 170 });
    });
    doc.save("resume-analysis.pdf");
  };

  if (loading) {
    return (
      <div className="grid min-h-[420px] place-items-center">
        <Loader2 className="animate-spin text-mint" size={34} />
      </div>
    );
  }

  if (error) {
    return <div className="panel p-6 text-red-700 dark:text-red-200">{error}</div>;
  }

  const extracted = resume.extractedData || {};
  const chartData = [
    { name: "TF-IDF", score: extracted.tfidfScore || 0 },
    { name: "Skills", score: extracted.skillScore || 0 },
    { name: "Final", score: resume.score || 0 }
  ];

  return (
    <div className="space-y-6">
      <section className="panel grid gap-6 p-6 lg:grid-cols-[180px_1fr_auto]">
        <ScoreRing score={resume.score} />
        <div>
          <p className="text-sm text-ink/55 dark:text-white/55">
            {new Date(resume.createdAt).toLocaleString()}
          </p>
          <h1 className="mt-2 text-3xl font-bold">{resume.originalName}</h1>
          <p className="mt-3 max-w-2xl text-ink/65 dark:text-white/65">
            {resume.score >= 80
              ? "Strong match. Your resume is aligned with the target role."
              : resume.score >= 60
                ? "Moderate match. A few focused improvements could lift this resume."
                : "Low match. Prioritize missing skills, keywords, and role-specific bullets."}
          </p>
        </div>
        <button className="btn-secondary self-start" type="button" onClick={exportPdf}>
          <Download size={18} />
          PDF
        </button>
        <Link className="btn-primary self-start" to={`/intelligence/${resume._id}`}>
          <BrainCircuit size={18} />
          Career AI
        </Link>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-6">
          <h2 className="text-xl font-bold">Score breakdown</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="score" fill="#35c99f" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-6">
          <h2 className="text-xl font-bold">Suggestions</h2>
          <div className="mt-4 space-y-3">
            {resume.suggestions.map((item) => (
              <p
                className="rounded-lg border border-ink/10 p-3 text-sm dark:border-white/10"
                key={item}
              >
                {item}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <SkillList title="Matched skills" items={extracted.matchedSkills} tone="green" />
        <SkillList title="Missing skills" items={extracted.missingSkills} tone="coral" />
        <SkillList title="Keywords to add" items={extracted.keywords} tone="blue" />
      </section>
    </div>
  );
}

function SkillList({ title, items = [], tone }) {
  const toneClass =
    tone === "green"
      ? "bg-mint/15 text-emerald-800 dark:text-mint"
      : tone === "coral"
        ? "bg-coral/15 text-red-800 dark:text-red-200"
        : "bg-skyglass text-sky-900 dark:bg-sky-400/15 dark:text-sky-200";

  return (
    <div className="panel p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {items.length ? (
          items.map((item) => (
            <span className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${toneClass}`} key={item}>
              {item}
            </span>
          ))
        ) : (
          <p className="text-sm text-ink/55 dark:text-white/55">None detected.</p>
        )}
      </div>
    </div>
  );
}
