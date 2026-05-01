export default function ScoreRing({ score = 0, size = 132 }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(score, 100) / 100) * circumference;

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 132 132" className="-rotate-90">
        <circle
          cx="66"
          cy="66"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="12"
          className="text-ink/10 dark:text-white/10"
        />
        <circle
          cx="66"
          cy="66"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-mint"
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-bold">{Math.round(score)}</p>
        <p className="text-xs uppercase text-ink/50 dark:text-white/50">Score</p>
      </div>
    </div>
  );
}
