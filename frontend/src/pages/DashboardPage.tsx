import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";

export const DashboardPage = () => {
  return (
    <div className="page">
      <Navbar />
      <main className="content">
        <h2>Your Career Hub</h2>
        <p className="muted">
          Analyze your resume, practice interviews, follow learning paths, and track your growth – all in one place.
        </p>
        <div className="grid">
          <Link to="/resume" className="card">
            <h3>AI Resume Mentor</h3>
            <p>Upload or paste your resume to get instant analysis, gaps, and tailored recommendations.</p>
          </Link>
          <Link to="/interview" className="card">
            <h3>Mock Interviews</h3>
            <p>Practice HR and technical interviews with AI-generated questions and feedback.</p>
          </Link>
          <Link to="/learning" className="card">
            <h3>Learning Hub</h3>
            <p>Curated YouTube, articles, and visual resources aligned with your skill gaps.</p>
          </Link>
          <Link to="/gamification" className="card">
            <h3>Gamified Progress</h3>
            <p>Earn XP, keep streaks, and unlock badges as you learn.</p>
          </Link>
        </div>
      </main>
    </div>
  );
};

