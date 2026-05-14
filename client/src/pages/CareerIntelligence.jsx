import { motion } from "framer-motion";
import { BrainCircuit, Loader2, Medal, Rocket } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ATSInsightsPanel from "../features/ATSInsights/ATSInsightsPanel";
import CareerDnaPanel from "../features/CareerDNA/CareerDnaPanel";
import CareerLab from "../features/CareerLab/CareerLab";
import CareerCoach from "../features/CareerCoach/CareerCoach";
import CareerMapFlow from "../features/CareerMap/CareerMapFlow";
import InterviewSimulator from "../features/InterviewSimulator/InterviewSimulator";
import RecruiterSimulation from "../features/RecruiterSimulation/RecruiterSimulation";
import api from "../services/api";

export default function CareerIntelligence() {
  const { id } = useParams();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/intelligence/${id}/overview`);
        setOverview(data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load intelligence profile");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="grid min-h-[420px] place-items-center">
        <Loader2 className="animate-spin text-mint" size={34} />
      </div>
    );
  }

  if (error) return <div className="panel p-6 text-red-700 dark:text-red-200">{error}</div>;

  const topRole = overview.careerPrediction.roles[0];
  const level =
    overview.careerDna.badgeScore >= 88 ? "Elite" : overview.careerDna.badgeScore >= 70 ? "Pro" : "Builder";

  return (
    <div className="space-y-6">
      <motion.section
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-lg bg-ink p-6 text-white dark:bg-white dark:text-ink"
        initial={{ opacity: 0, y: 16 }}
      >
        <div className="absolute right-8 top-8 h-40 w-40 rounded-full border border-mint/40" />
        <div className="absolute right-20 top-20 h-16 w-16 rounded-full bg-mint/20 blur-xl" />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-mint dark:text-emerald-700">
              <BrainCircuit size={18} />
              AI Career Intelligence Platform
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight">
              Your resume is now a hiring simulation, career map, and interview trainer.
            </h1>
            <p className="mt-3 max-w-2xl text-white/70 dark:text-ink/65">
              Best-fit path: {topRole.role}. ATS pass probability: {overview.atsSimulation.passProbability}%.
            </p>
          </div>
          <div className="grid min-w-44 place-items-center rounded-lg border border-white/15 p-5 text-center dark:border-ink/10">
            <Medal className="text-mint" size={34} />
            <p className="mt-2 text-4xl font-bold">{level}</p>
            <p className="text-sm opacity-70">Career Level</p>
          </div>
        </div>
      </motion.section>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <CareerDnaPanel dna={overview.careerDna} />
        <ATSInsightsPanel ats={overview.atsSimulation} />
      </div>

      <section className="panel p-5">
        <div className="flex items-center gap-3">
          <Rocket className="text-coral" size={24} />
          <div>
            <p className="text-sm text-ink/55 dark:text-white/55">Future Career Predictor</p>
            <h2 className="text-2xl font-bold">Projected paths and salary trajectory</h2>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {overview.careerPrediction.roles.slice(0, 3).map((role) => (
            <div className="rounded-lg border border-ink/10 p-4 dark:border-white/10" key={role.role}>
              <p className="font-bold">{role.role}</p>
              <p className="mt-1 text-3xl font-bold text-emerald-700 dark:text-mint">{role.fit}%</p>
              <p className="text-sm text-ink/55 dark:text-white/55">{role.narrative}</p>
              <p className="mt-2 text-sm font-semibold">
                ${role.salaryTrajectory[0].salary.toLocaleString()} → ${role.salaryTrajectory[2].salary.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 rounded-lg bg-coral/10 p-3 text-sm">
          AI-era career risk: <strong>{overview.careerPrediction.careerRiskScore}%</strong>. {overview.careerPrediction.riskInterpretation}
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        {overview.personaAnalysis.map((persona, i) => (
          <motion.div
            className="glass-panel p-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            key={persona.persona}
          >
            <p className="text-sm text-ink/55 dark:text-white/55">Multi-persona analysis</p>
            <h2 className="text-xl font-bold">{persona.persona}</h2>
            <p className="mt-2 text-4xl font-bold">{persona.score}%</p>
            <div className="mt-3 space-y-2">
              {persona.feedback.map((item) => (
                <p className="rounded-lg bg-ink/5 p-2 text-sm dark:bg-white/5" key={item}>
                  {item}
                </p>
              ))}
            </div>
          </motion.div>
        ))}
      </section>

      <CareerMapFlow map={overview.careerMap} />
      <RecruiterSimulation recruiterScan={overview.recruiterScan} />
      <CareerLab resumeId={id} overview={overview} />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <InterviewSimulator resumeId={id} />
        <CareerCoach resumeId={id} />
      </div>

      <Link className="btn-secondary" to={`/results/${id}`}>
        Back to analysis results
      </Link>
    </div>
  );
}
