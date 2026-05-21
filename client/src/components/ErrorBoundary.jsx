import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("App render error:", error, info);
  }

  reset = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    this.setState({ error: null });
    window.location.href = "/dashboard";
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="grid min-h-screen place-items-center bg-[#f6faf8] px-4 text-ink dark:bg-[#101615] dark:text-white">
        <div className="panel max-w-md p-6 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-200">
            <AlertTriangle size={24} />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Something broke in the app</h1>
          <p className="mt-2 text-sm text-ink/60 dark:text-white/60">
            I reset the local demo session and sent you back to the dashboard. The server is still running.
          </p>
          <button className="btn-primary mt-5" type="button" onClick={this.reset}>
            <RotateCcw size={18} />
            Reset session
          </button>
        </div>
      </div>
    );
  }
}
