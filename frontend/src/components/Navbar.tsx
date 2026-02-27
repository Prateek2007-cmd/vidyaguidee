import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  const isActive = (path: string) => (location.pathname === path ? "nav-link active" : "nav-link");

  return (
    <header className="navbar">
      <div className="nav-left">
        <span className="logo">VidyaGuide</span>
      </div>
      <nav className="nav-center">
        <Link className={isActive("/")} to="/">
          Dashboard
        </Link>
        <Link className={isActive("/resume")} to="/resume">
          Resume
        </Link>
        <Link className={isActive("/interview")} to="/interview">
          Interview
        </Link>
        <Link className={isActive("/learning")} to="/learning">
          Learning
        </Link>
        <Link className={isActive("/gamification")} to="/gamification">
          Progress
        </Link>
        <Link className={isActive("/quiz")} to="/quiz">
          Quiz
        </Link>
        <Link className={isActive("/profile")} to="/profile">
          Profile
        </Link>
      </nav>
      <div className="nav-right">
        <button className="secondary" onClick={handleLogout} type="button">
          Logout
        </button>
      </div>
    </header>
  );
};

