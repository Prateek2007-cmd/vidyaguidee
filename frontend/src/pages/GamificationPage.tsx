import { FormEvent, useState } from "react";
import axios from "axios";
import { Navbar } from "../components/Navbar";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

interface GamificationState {
  xp: number;
  level: number;
  streak: number;
  badges: string[];
}

export const GamificationPage = () => {
  const [state, setState] = useState<GamificationState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const completeQuest = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post<GamificationState>(`${API_BASE}/gamification/update`, {
        xp_delta: 100,
        streak_delta: 1,
        completed_quest: "Daily learning streak"
      });
      setState(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Failed to update progress.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <Navbar />
      <main className="content">
        <h2>Gamified Progress</h2>
        <p className="muted">Keep your learning streak alive and watch your XP and levels grow.</p>

        <form className="card form" onSubmit={completeQuest}>
          <p>Mark today&apos;s learning as complete to gain XP, continue your streak, and unlock badges.</p>
          {error && <div className="error">{error}</div>}
          <button className="primary" type="submit" disabled={loading}>
            {loading ? "Updating..." : "Complete today&apos;s quest"}
          </button>
        </form>

        {state && (
          <section className="mt-lg grid">
            <div className="card">
              <h3>Overview</h3>
              <p>
                <strong>XP:</strong> {state.xp}
              </p>
              <p>
                <strong>Level:</strong> {state.level}
              </p>
              <p>
                <strong>Streak:</strong> {state.streak} days
              </p>
            </div>
            <div className="card">
              <h3>Badges</h3>
              <ul>
                {state.badges.map(b => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

