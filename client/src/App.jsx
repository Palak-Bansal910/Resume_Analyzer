import { Moon, Sun, UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { isAuthenticated, logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  const publicPage = ["/login", "/signup"].includes(location.pathname);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  if (!isAuthenticated && !publicPage) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="min-h-screen bg-[#f6faf8] text-ink dark:bg-[#101615] dark:text-white">
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-white/85 backdrop-blur dark:border-white/10 dark:bg-[#101615]/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/dashboard" className="flex items-center gap-3 font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-mint text-ink">
              RA
            </span>
            <span>Resume Analyzer</span>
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
                  navigate("/login");
                }}
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {isAuthenticated && user && (
          <p className="mb-5 text-sm text-ink/60 dark:text-white/60">Welcome back, {user.name}</p>
        )}
        <Outlet />
      </main>
    </div>
  );
}
