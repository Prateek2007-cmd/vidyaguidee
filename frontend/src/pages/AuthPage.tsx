import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../auth/AuthContext";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export const AuthPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isLogin) {
        const form = new URLSearchParams();
        form.append("username", email);
        form.append("password", password);
        form.append("grant_type", "password");
        const res = await axios.post(`${API_BASE}/auth/login`, form, {
          headers: { "Content-Type": "application/x-www-form-urlencoded" }
        });
        await login(res.data.access_token);
      } else {
        const res = await axios.post(`${API_BASE}/auth/signup`, {
          email,
          password,
          full_name: fullName
        });
        await login(res.data.access_token);
      }
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.detail ?? err.message ?? "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <h1>VidyaGuide</h1>
        <p className="muted">{isLogin ? "Welcome back" : "Create your career mentor account"}</p>
        <form onSubmit={handleSubmit} className="form">
          {!isLogin && (
            <div className="field">
              <label>Full name</label>
              <input value={fullName} onChange={e => setFullName(e.target.value)} required />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <div className="error">{error}</div>}
          <button className="primary" disabled={loading} type="submit">
            {loading ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
          </button>
        </form>
        <button className="link" onClick={() => setIsLogin(!isLogin)} type="button">
          {isLogin ? "Need an account? Sign up" : "Already have an account? Log in"}
        </button>
      </div>
    </div>
  );
};

