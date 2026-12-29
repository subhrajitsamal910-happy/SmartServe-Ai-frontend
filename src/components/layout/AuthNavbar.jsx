import { Link } from "react-router-dom";
import "./AuthNavbar.css";
import ThemeToggle from "../../theme/ThemeToggle";

export default function AuthNavbar({ showSignIn = false, showLinks = true }) {
  return (
    <header className="auth-navbar">
      <Link to="/" className="brand">
        <div className="brand-icon">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <span>Smart Serve</span>
      </Link>

      {showLinks ? (
        <nav className="navbar-links">
          <Link to="/choose-role">Get Started</Link>
          <Link to="/#about">About Us</Link>
          <Link to="/#contact">Contact Us</Link>
          <Link to="/customer/support">Help Center</Link>

          {showSignIn && (
            <Link to="/login" className="signin-nav">
              Sign In
            </Link>
          )}

          <Link to="/register" className="signup-nav">
            Sign Up
          </Link>
          <ThemeToggle />
        </nav>
      ) : (
        <ThemeToggle />
      )}
    </header>
  );
}
