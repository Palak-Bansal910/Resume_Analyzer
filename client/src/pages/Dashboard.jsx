import { Award, BarChart3, Clock, FileUp, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ResumeCard from "../components/ResumeCard";
import api from "../services/api";

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [profileResponse, historyResponse] = await Promise.all([
          api.get("/user/profile"),
          api.get("/resume/history")
        ]);
        setProfile(profileResponse.data);
        setHistory(historyResponse.data.resumes);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="grid min-h-[420px] place-items-center">
        <Loader2 className="animate-spin text-mint" size={34} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<FileUp size={20} />}
          label="Analyses"
          value={profile?.stats.totalResumes || 0}
        />
        <StatCard
          icon={<BarChart3 size={20} />}
          label="Latest score"
          value={profile?.stats.latestScore === null ? "New" : `${profile?.stats.latestScore}%`}
        />
        <StatCard
          icon={<Clock size={20} />}
          label="Last upload"
          value={
            profile?.stats.latestAnalysisAt
              ? new Date(profile.stats.latestAnalysisAt).toLocaleDateString()
              : "None yet"
          }
        />
        <StatCard
          icon={<Award size={20} />}
          label="Career XP"
          value={profile?.user?.xp ?? 0}
          sub={profile?.user?.careerLevel ? `${profile.user.careerLevel} tier` : ""}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-lg bg-ink p-6 text-white dark:bg-white dark:text-ink">
          <h1 className="text-3xl font-bold">Ready for your next role?</h1>
          <p className="mt-3 text-white/70 dark:text-ink/65">
            Upload a resume and paste the job description. The analyzer will score alignment,
            identify missing skills, and save the result to your history.
          </p>
          <Link className="btn-primary mt-6 bg-mint text-ink hover:bg-emerald-300" to="/upload">
            <FileUp size={18} />
            Analyze resume
          </Link>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Recent analyses</h2>
          </div>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {history.length ? (
            <div className="space-y-3">
              {history.slice(0, 5).map((resume) => (
                <ResumeCard key={resume.id} resume={resume} />
              ))}
            </div>
          ) : (
            <div className="panel p-6 text-center text-ink/60 dark:text-white/60">
              No resume uploads yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="glass-panel p-5">
      <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-mint/20 text-emerald-700 dark:text-mint">
        {icon}
      </div>
      <p className="text-sm text-ink/55 dark:text-white/55">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
      {sub ? <p className="mt-1 text-xs text-ink/50 dark:text-white/50">{sub}</p> : null}
    </div>
  );
}
