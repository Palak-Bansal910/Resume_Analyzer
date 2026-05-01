import { createContext, useContext, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(readStoredUser);

  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login: (payload) => authenticate("/auth/login", payload),
      signup: (payload) => authenticate("/auth/signup", payload),
      logout
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

function readStoredUser() {
  const stored = localStorage.getItem("user");
  if (!stored) return null;

  try {
    return JSON.parse(stored);
  } catch (_error) {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return null;
  }
}

export function getApiErrorMessage(error, fallback = "Something went wrong") {
  const data = error.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length) {
    return data.errors.map((item) => item.message).join(" ");
  }

  return data?.message || error.message || fallback;
}
