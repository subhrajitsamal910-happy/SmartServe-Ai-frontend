import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ProviderStep4.css";
import ThemeToggle from "../../../theme/ThemeToggle";

function ProviderStep4() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = () => {
    setError("");

    if (!password || !confirmPassword) {
      setError("Please fill in both password fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Password must contain at least one letter and one number.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Frontend-only: continue to the final registration page.
    navigate("/service-provider/register/step-5");
  };

  return (
    <main className="provider-password-page">
      {/* Header */}
      <header className="provider-password-header">
        <div className="password-brand">
          <div className="password-brand-icon">
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <path
                d="M32 8 53 19 32 30 11 19 32 8Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <path
                d="m11 29 21 11 21-11M11 39l21 11 21-11"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1>Smart Serve</h1>
        </div>
        <ThemeToggle onDark className="theme-toggle-end" />
      </header>

      <div className="provider-password-container">
        {/* Progress Bar */}
        <div className="password-progress">
          <div className="password-progress-step completed">
            <div className="password-progress-line"></div>
            <span>Details</span>
          </div>

          <div className="password-progress-step completed">
            <div className="password-progress-line"></div>
            <span>Documents</span>
          </div>

          <div className="password-progress-step completed">
            <div className="password-progress-line"></div>
            <span>Email</span>
          </div>

          <div className="password-progress-step active">
            <div className="password-progress-line"></div>
            <span>Password</span>
          </div>
        </div>

        {/* Password Card */}
        <section className="provider-password-card">
          <h2>Set your password</h2>

          <p className="password-instruction">
            At least 8 characters, with a letter and a number.
          </p>

          {/* Password Field */}
          <div className="password-field">
            <label htmlFor="provider-password">Password</label>
            <input
              id="provider-password"
              type={showPasswords ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
            />
          </div>

          {/* Confirm Password Field */}
          <div className="password-field">
            <label htmlFor="provider-confirm-password">Confirm password</label>
            <input
              id="provider-confirm-password"
              type={showPasswords ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setError("");
              }}
            />
          </div>

          {/* Show Password Checkbox */}
          <label className="show-password-option">
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={(event) => setShowPasswords(event.target.checked)}
            />
            <span>Show passwords</span>
          </label>

          {/* Validation Error */}
          {error && <p className="password-error">{error}</p>}

          {/* Navigation Buttons */}
          <div className="password-navigation">
            <button
              type="button"
              className="password-back-button"
              onClick={() => navigate("/service-provider/register/step-3")}
            >
              <span>←</span> Back
            </button>

            <button
              type="button"
              className="password-register-button"
              onClick={handleRegister}
            >
              Register Now <span>→</span>
            </button>
          </div>
        </section>

        <p className="password-prototype-notice">
          Prototype only: nothing you enter or upload is sent or saved.
        </p>
      </div>
    </main>
  );
}

export default ProviderStep4;
