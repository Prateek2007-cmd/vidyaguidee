import { FormEvent, useState } from "react";
import axios from "axios";
import { Navbar } from "../components/Navbar";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

interface InterviewTurn {
  question: string;
  answer: string;
  feedback: string;
  score: number;
}

interface InterviewState {
  next_question: string;
  feedback: string;
  overall_score: number;
  history: InterviewTurn[];
}

export const InterviewPage = () => {
  const [role, setRole] = useState("Full-Stack Developer");
  const [mode, setMode] = useState<"technical" | "hr">("technical");
  const [state, setState] = useState<InterviewState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startInterview = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post<InterviewState>(`${API_BASE}/interview/start`, {
        role,
        mode
      });
      setState(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Failed to start interview.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <Navbar />
      <main className="content">
        <h2>Mock Interview Simulator</h2>
        <p className="muted">Start an AI-powered HR or technical interview and get structured feedback.</p>

        <form className="card form" onSubmit={startInterview}>
          <div className="field">
            <label>Role</label>
            <input value={role} onChange={e => setRole(e.target.value)} />
          </div>
          <div className="field">
            <label>Mode</label>
            <select value={mode} onChange={e => setMode(e.target.value as "technical" | "hr")}>
              <option value="technical">Technical</option>
              <option value="hr">HR / Behavioral</option>
            </select>
          </div>
          {error && <div className="error">{error}</div>}
          <button className="primary" type="submit" disabled={loading}>
            {loading ? "Starting..." : "Start interview"}
          </button>
        </form>

        {state && (
          <section className="grid mt-lg">
            <div className="card">
              <h3>Current question</h3>
              <p>{state.next_question}</p>
              <p className="muted">Answer this aloud or write it down – then check the feedback below.</p>
            </div>
            <div className="card">
              <h3>Overall feedback</h3>
              <p>{state.feedback}</p>
              <p className="muted">Score: {state.overall_score}/100</p>
            </div>
            <div className="card">
              <h3>History</h3>
              <ul>
                {state.history.map((t, idx) => (
                  <li key={`${t.question}-${idx}`}>
                    <strong>Q:</strong> {t.question}
                    <br />
                    <strong>Feedback:</strong> {t.feedback} ({t.score}/10)
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

