import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

// Add axios interceptor to always include auth token
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("vg_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface User {
  id: number;
  email: string;
  full_name?: string | null;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  loading: true,
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  login: async () => {},
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  logout: () => {}
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("vg_token");
    if (!stored) {
      setLoading(false);
      return;
    }
    void handleLogin(stored);
  }, []);

  const handleLogin = async (accessToken: string) => {
    try {
      setToken(accessToken);
      localStorage.setItem("vg_token", accessToken);
      axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
      
      try {
        const res = await axios.get<User>(`${API_BASE}/auth/me`);
        setUser(res.data);
      } catch (meError) {
        // If /auth/me fails, still keep the token
        // The user is authenticated, just user info fetch failed
        console.warn("Failed to fetch user info, but keeping token", meError);
        setUser({ id: 0, email: "unknown", full_name: null });
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("vg_token");
    delete axios.defaults.headers.common.Authorization;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login: handleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

