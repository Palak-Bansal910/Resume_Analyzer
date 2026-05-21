import React from "react";
import ReactDOM from "react-dom/client";
import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import CareerIntelligence from "./pages/CareerIntelligence.jsx";
import Dashboard from "./pages/Dashboard.jsx";
// AUTH TEMPORARILY DISABLED:
// import Login from "./pages/Login.jsx";
import Results from "./pages/Results.jsx";
// import Signup from "./pages/Signup.jsx";
import UploadResume from "./pages/UploadResume.jsx";
import "./styles.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      // AUTH TEMPORARILY DISABLED:
      // { path: "login", element: <Login /> },
      // { path: "signup", element: <Signup /> },
      { path: "login", element: <Navigate to="/dashboard" replace /> },
      { path: "signup", element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "upload", element: <UploadResume /> },
      { path: "results/:id", element: <Results /> },
      { path: "intelligence/:id", element: <CareerIntelligence /> }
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
