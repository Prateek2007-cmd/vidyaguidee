import { useEffect, useState } from "react";
import axios from "axios";
import { Navbar } from "../components/Navbar";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

interface Profile {
  id: number;
  email: string;
  full_name?: string | null;
  total_resume_analyses: number;
  total_quiz_attempts: number;
  avg_quiz_score: number | null;
  xp: number;
  level: number;
  streak: number;
  badges: string[];
}

export const ProfilePage = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setError(null);
      try {
        const res = await axios.get<Profile>(`${API_BASE}/profile/me`);
        setProfile(res.data);
      } catch (err: any) {
        setError(err.response?.data?.detail ?? "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <div className="page">
      <Navbar />
      <main className="content">
        <h2>Your Profile</h2>
        {loading && <p className="muted">Loading...</p>}
        {error && <div className="error">{error}</div>}
        {profile && (
          <section className="grid mt-lg">
            <div className="card">
              <h3>Account</h3>
              <p>
                <strong>Email:</strong> {profile.email}
              </p>
              {profile.full_name && (
                <p>
                  <strong>Name:</strong> {profile.full_name}
                </p>
              )}
            </div>
            <div className="card">
              <h3>Learning stats</h3>
              <p>
                <strong>Resume analyses:</strong> {profile.total_resume_analyses}
              </p>
              <p>
                <strong>Quiz attempts:</strong> {profile.total_quiz_attempts}
              </p>
              <p>
                <strong>Average quiz score:</strong>{" "}
                {profile.avg_quiz_score != null ? `${profile.avg_quiz_score.toFixed(1)}%` : "N/A"}
              </p>
            </div>
            <div className="card">
              <h3>Gamification</h3>
              <p>
                <strong>XP:</strong> {profile.xp}
              </p>
              <p>
                <strong>Level:</strong> {profile.level}
              </p>
              <p>
                <strong>Streak:</strong> {profile.streak} days
              </p>
              <p>
                <strong>Badges:</strong> {profile.badges.length ? profile.badges.join(", ") : "None yet"}
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

