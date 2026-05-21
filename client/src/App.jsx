import { Moon, Sun, UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import AnimatedBackground from "./components/AnimatedBackground";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  // AUTH TEMPORARILY DISABLED:
  // const publicPage = ["/login", "/signup"].includes(location.pathname);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  // AUTH TEMPORARILY DISABLED:
  // if (!isAuthenticated && !publicPage) {
  //   return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  // }

  return (
    <div className="relative min-h-screen text-ink dark:text-white">
      <AnimatedBackground />
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-[#101615]/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/dashboard" className="flex items-center gap-3 font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-mint/90 text-ink shadow-sm ring-1 ring-mint/40">
              CI
            </span>
            <span>Career Intelligence</span>
          </Link>

          <nav className="flex items-center gap-2">
            {isAuthenticated && (
              <>
                <Link className="btn-secondary hidden sm:inline-flex" to="/dashboard">
                  Dashboard
                </Link>
                <Link className="btn-primary" to="/upload">
                  <UploadCloud size={18} />
                  Upload
                </Link>
              </>
            )}
            <button
              className="btn-secondary px-3"
              type="button"
              onClick={() => setDark((value) => !value)}
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {isAuthenticated && (
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  logout();
                  navigate("/dashboard");
                }}
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8">
        {isAuthenticated && user && (
          <p className="mb-5 text-sm text-ink/60 dark:text-white/60">Welcome back, {user.name}</p>
        )}
        <Outlet />
      </main>
    </div>
  );
}
