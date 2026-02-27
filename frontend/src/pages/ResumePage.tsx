import { FormEvent, useState } from "react";
import axios from "axios";
import { Navbar } from "../components/Navbar";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

interface SkillGap {
  skill: string;
  level: string;
  priority: number;
}

interface ResumeAnalysis {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  missing_skills: SkillGap[];
  recommendations: string[];
}

export const ResumePage = () => {
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post<ResumeAnalysis>(`${API_BASE}/resume/analyze`, {
        resume_text: resumeText,
        target_role: targetRole || null
      });
      setAnalysis(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Failed to analyze resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <Navbar />
      <main className="content">
        <h2>AI Resume Mentor</h2>
        <p className="muted">Paste your resume text and target role to get a detailed analysis.</p>
        <form className="card form" onSubmit={handleSubmit}>
          <div className="field">
            <label>Target role (optional)</label>
            <input value={targetRole} onChange={e => setTargetRole(e.target.value)} placeholder="Full-Stack Developer" />
          </div>
          <div className="field">
            <label>Resume text</label>
            <textarea
              rows={10}
              value={resumeText}
              onChange={e => setResumeText(e.target.value)}
              placeholder="Paste your resume here..."
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button className="primary" type="submit" disabled={loading}>
            {loading ? "Analyzing..." : "Analyze resume"}
          </button>
        </form>

        {analysis && (
          <section className="grid mt-lg">
            <div className="card">
              <h3>Summary</h3>
              <p>{analysis.summary}</p>
            </div>
            <div className="card">
              <h3>Strengths</h3>
              <ul>
                {analysis.strengths.map(s => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="card">
              <h3>Weaknesses</h3>
              <ul>
                {analysis.weaknesses.map(w => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
            <div className="card">
              <h3>Missing skills</h3>
              <ul>
                {analysis.missing_skills.map(s => (
                  <li key={s.skill}>
                    <strong>{s.skill}</strong> – {s.level} (priority {s.priority})
                  </li>
                ))}
              </ul>
            </div>
            <div className="card">
              <h3>Recommendations</h3>
              <ul>
                {analysis.recommendations.map(r => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

