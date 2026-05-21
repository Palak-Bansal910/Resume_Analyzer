import { createContext, useContext, useMemo, useState } from "react";
// AUTH TEMPORARILY DISABLED:
// Keep API-backed auth code commented for restoration. Demo mode provides a
// stable local user and treats the app as authenticated without tokens.
// import api from "../services/api";

const AuthContext = createContext(null);
const DEMO_USER = {
  id: "000000000000000000000001",
  name: "Demo User",
  email: "demo@resume-analyzer.local",
  careerLevel: "Beginner",
  xp: 0,
  badges: []
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(DEMO_USER);
  };

  const value = useMemo(
    () => ({
      token: null,
      user,
      isAuthenticated: true,
      login: async () => user,
      signup: async () => user,
      logout
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

function readStoredUser() {
  localStorage.removeItem("token");
  const stored = localStorage.getItem("user");
  if (!stored) {
    localStorage.setItem("user", JSON.stringify(DEMO_USER));
    return DEMO_USER;
  }

  try {
    return { ...DEMO_USER, ...JSON.parse(stored) };
  } catch (_error) {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.setItem("user", JSON.stringify(DEMO_USER));
    return DEMO_USER;
  }
}

/*
Original API-backed auth flow:

const [token, setToken] = useState(() => localStorage.getItem("token"));

const authenticate = async (path, payload) => {
  const { data } = await api.post(path, payload);
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
  setToken(data.token);
  setUser(data.user);
  return data.user;
};
*/

export function getApiErrorMessage(error, fallback = "Something went wrong") {
  const data = error.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length) {
    return data.errors.map((item) => item.message).join(" ");
  }

  return data?.message || error.message || fallback;
}
