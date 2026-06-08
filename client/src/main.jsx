import React from "react";
import ReactDOM from "react-dom/client";
import { Navigate, RouterProvider, createBrowserRouter, useLocation } from "react-router-dom";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import CareerIntelligence from "./pages/CareerIntelligence.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import Results from "./pages/Results.jsx";
import Signup from "./pages/Signup.jsx";
import UploadResume from "./pages/UploadResume.jsx";
import "./styles.css";

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

function PublicOnly({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to={location.state?.from || "/dashboard"} replace />;
  }

  return children;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "login", element: <PublicOnly><Login /></PublicOnly> },
      { path: "signup", element: <PublicOnly><Signup /></PublicOnly> },
      { path: "dashboard", element: <RequireAuth><Dashboard /></RequireAuth> },
      { path: "upload", element: <RequireAuth><UploadResume /></RequireAuth> },
      { path: "results/:id", element: <RequireAuth><Results /></RequireAuth> },
      { path: "intelligence/:id", element: <RequireAuth><CareerIntelligence /></RequireAuth> }
    ]
  }
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
