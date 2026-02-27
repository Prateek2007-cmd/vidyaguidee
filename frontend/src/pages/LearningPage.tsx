import { FormEvent, useState } from "react";
import axios from "axios";
import { Navbar } from "../components/Navbar";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

interface LearningResource {
  title: string;
  url: string;
  platform: string;
  thumbnail?: string;
}

interface LearningResponse {
  youtube: LearningResource[];
  articles: LearningResource[];
  visuals: LearningResource[];
}

export const LearningPage = () => {
  const [skills, setSkills] = useState("React, FastAPI, system design");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<LearningResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payloadSkills = skills
        .split(",")
        .map(s => s.trim())
        .filter(Boolean);
      const res = await axios.post<LearningResponse>(`${API_BASE}/learning/resources`, {
        skills: payloadSkills
      });
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Failed to fetch learning resources.");
    } finally {
      setLoading(false);
    }
  };

  const renderList = (items: LearningResource[]) => (
    <div className="resource-list">
      {items.map(item => (
        <a key={item.url} href={item.url} target="_blank" rel="noreferrer" className="resource-item">
          {item.thumbnail && <img src={item.thumbnail} alt={item.title} />}
          <div>
            <h4>{item.title}</h4>
            <p className="muted">{item.platform}</p>
          </div>
        </a>
      ))}
    </div>
  );

  return (
    <div className="page">
      <Navbar />
      <main className="content">
        <h2>Learning Hub</h2>
        <p className="muted">Get curated YouTube, article, and visual content based on your skills and gaps.</p>

        <form className="card form" onSubmit={handleSubmit}>
          <div className="field">
            <label>Skills / topics</label>
            <input
              value={skills}
              onChange={e => setSkills(e.target.value)}
              placeholder="React, SQL, data structures"
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button className="primary" type="submit" disabled={loading}>
            {loading ? "Fetching..." : "Get learning resources"}
          </button>
        </form>

        {data && (
          <section className="mt-lg grid">
            <div className="card">
              <h3>YouTube</h3>
              {renderList(data.youtube)}
            </div>
            <div className="card">
              <h3>Articles</h3>
              {renderList(data.articles)}
            </div>
            <div className="card">
              <h3>Visuals</h3>
              {renderList(data.visuals)}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

