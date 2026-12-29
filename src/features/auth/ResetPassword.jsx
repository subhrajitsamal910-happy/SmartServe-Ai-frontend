import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthNavbar from "../../components/layout/AuthNavbar";
import "./ResetPassword.css";

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v3" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.5 1.2-1.5 2.5-2.8 3.5" />
      <path d="M6.2 6.2C3.9 7.7 2.5 10 2.5 12c1 2.5 4.5 7 9.5 7 1.2 0 2.3-.2 3.3-.7" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    // Frontend demonstration only.
    // Actual password reset will be handled during backend integration.
    navigate("/password-reset-success");
  };

  return (
    <div className="reset-page">
      <div className="reset-container">
        <AuthNavbar showSignIn />

        <main className="reset-card">
          <div className="reset-heading">
            <h1>Reset password</h1>
            <p>Enter and confirm your new password.</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* New Password */}

            <div className="reset-form-group">
              <label htmlFor="new-password">New password</label>

              <div className="reset-input-wrapper">
                <LockIcon />

                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setMessage("");
                  }}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="reset-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
            </div>

            {/* Confirm Password */}

            <div className="reset-form-group">
              <label htmlFor="confirm-password">Re-enter password</label>

              <div className="reset-input-wrapper">
                <LockIcon />

                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter the password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setMessage("");
                  }}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="reset-eye-button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  <EyeIcon visible={showConfirmPassword} />
                </button>
              </div>
            </div>

            {message && (
              <p className="reset-error" role="alert">
                {message}
              </p>
            )}

            {/* Submit */}

            <button type="submit" className="reset-submit-button">
              Submit
              <span>→</span>
            </button>
          </form>

          {/* Back to Login */}

          <div className="reset-back">
            <Link to="/login">
              <span>←</span>
              Back to log in
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
