import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ProviderSuccess.css";
import ThemeToggle from "../../../theme/ThemeToggle";

function ProviderSuccess() {
  const navigate = useNavigate();

  return (
    <main className="provider-success-page">
      {/* Header */}
      <header className="provider-success-header">
        <div className="success-header-brand">
          <div className="success-header-icon">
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

      {/* Success Card */}
      <div className="provider-success-container">
        <section className="provider-success-card">
          <div className="success-check-icon" aria-label="Success">
            ✓
          </div>

          <h2>Registration Successful!</h2>

          <p className="success-description">
            Your service provider account has been created successfully. It is
            now pending admin approval.
          </p>

          <button
            type="button"
            className="success-login-button"
            onClick={() => navigate("/login")}
          >
            Go to Login <span>→</span>
          </button>

          {/* Smart Serve AI Branding */}
          <div className="success-footer-brand">
            <div className="success-footer-icon">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path
                  d="M10 43 50 10 90 43M20 38V88H43M80 38V88H62"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M65 31 75 21 88 34 78 44"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M70 43 44 70M35 62 28 79 45 73 70 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="success-footer-text">
              <h3>Smart Serve AI</h3>
              <p>Connect · Hire · Grow</p>
            </div>
          </div>
        </section>

        <p className="success-prototype-notice">
          Prototype only: nothing you enter or upload is sent or saved.
        </p>
      </div>
    </main>
  );
}

export default ProviderSuccess;
