import { motion } from "framer-motion";

export default function AnimatedBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.08, 1] }}
        className="absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-mint/25 blur-3xl dark:bg-mint/10"
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        animate={{ opacity: [0.25, 0.45, 0.25], x: [0, 40, 0] }}
        className="absolute -right-24 bottom-0 h-[380px] w-[380px] rounded-full bg-coral/20 blur-3xl dark:bg-coral/10"
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        animate={{ opacity: [0.15, 0.3, 0.15] }}
        className="absolute left-1/3 top-1/4 h-64 w-64 rounded-full bg-sky-400/15 blur-2xl dark:bg-sky-500/10"
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(53,201,159,0.12),_transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(53,201,159,0.08),_transparent_50%)]" />
    </div>
  );
}
