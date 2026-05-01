import { AlertCircle, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthForm({
  mode,
  values,
  error,
  loading,
  onChange,
  onSubmit
}) {
  const isLogin = mode === "login";

  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="flex min-h-[520px] flex-col justify-between rounded-lg bg-ink p-8 text-white dark:bg-white dark:text-ink">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-mint dark:text-emerald-700">
            AI Resume Analyzer
          </p>
          <h1 className="mt-5 max-w-xl text-4xl font-bold leading-tight md:text-5xl">
            Match your resume to roles with evidence, not guesswork.
          </h1>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {["Skill gaps", "ATS keywords", "Saved history"].map((item) => (
            <div key={item} className="rounded-lg border border-white/15 p-4 dark:border-ink/10">
              <p className="text-sm font-semibold">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="panel p-6 sm:p-8">
        <h2 className="text-2xl font-bold">{isLogin ? "Log in" : "Create account"}</h2>
        <p className="mt-2 text-sm text-ink/60 dark:text-white/60">
          {isLogin ? "Continue to your dashboard." : "Start tracking resume analyses."}
        </p>

        {error && (
          <div className="mt-5 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          {!isLogin && (
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Name</span>
              <input
                className="input"
                name="name"
                value={values.name}
                onChange={onChange}
                placeholder="Palak Sharma"
                required
              />
            </label>
          )}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Email</span>
            <input
              className="input"
              name="email"
              type="email"
              value={values.email}
              onChange={onChange}
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Password</span>
            <input
              className="input"
              name="password"
              type="password"
              value={values.password}
              onChange={onChange}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>
          <button className="btn-primary w-full" disabled={loading} type="submit">
            {loading && <Loader2 className="animate-spin" size={18} />}
            {isLogin ? "Log in" : "Sign up"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/60 dark:text-white/60">
          {isLogin ? "New here?" : "Already have an account?"}{" "}
          <Link className="font-semibold text-emerald-700 dark:text-mint" to={isLogin ? "/signup" : "/login"}>
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </section>
    </div>
  );
}
