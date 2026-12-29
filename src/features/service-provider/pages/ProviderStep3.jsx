import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ProviderStep3.css";
import ThemeToggle from "../../../theme/ThemeToggle";

function ProviderStep3() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(30);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Resend OTP countdown
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  const handleResendOtp = () => {
    if (countdown > 0) return;

    setCountdown(30);
    setOtp("");
    setError("");
    setSuccess("Demo OTP is 123456. No email is sent.");
  };

  const handleVerifyOtp = () => {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }

    if (otp !== "123456") {
      setError("Incorrect OTP. Please enter the demo code 123456.");
      return;
    }

    setSuccess("Email verified successfully!");

    setTimeout(() => {
      navigate("/service-provider/register/step-4");
    }, 500);
  };

  return (
    <main className="provider-email-page">
      {/* Header */}
      <header className="provider-email-header">
        <div className="email-brand">
          <div className="email-brand-icon">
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

      <div className="provider-email-container">
        {/* Progress Steps */}
        <div className="email-progress">
          <div className="email-progress-step completed">
            <div className="email-progress-line"></div>
            <span>Details</span>
          </div>

          <div className="email-progress-step completed">
            <div className="email-progress-line"></div>
            <span>Documents</span>
          </div>

          <div className="email-progress-step active">
            <div className="email-progress-line"></div>
            <span>Email</span>
          </div>

          <div className="email-progress-step">
            <div className="email-progress-line"></div>
            <span>Password</span>
          </div>
        </div>

        {/* Email Verification Card */}
        <section className="provider-email-card">
          <h2 className="email-card-title">Verify your email</h2>

          {/* Email Address */}
          <div className="email-input-section">
            <label htmlFor="provider-email">Email address</label>

            <input
              id="provider-email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
            />
          </div>

          {/* Resend OTP */}
          <button
            type="button"
            className="resend-otp-button"
            onClick={handleResendOtp}
            disabled={countdown > 0}
          >
            {countdown > 0 ? `Resend OTP in ${countdown}s` : "Resend OTP"}
          </button>

          {/* OTP Input */}
          <div className="otp-section">
            <h3>Enter OTP</h3>

            <p className="demo-otp-text">
              Demo code: <strong>123456</strong> (no email is sent).
            </p>

            <input
              className="otp-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="•  •  •  •  •  •"
              value={otp}
              onChange={(event) => {
                const value = event.target.value.replace(/\D/g, "").slice(0, 6);

                setOtp(value);
                setError("");
              }}
              aria-label="Enter six-digit OTP"
            />
          </div>

          {/* Feedback */}
          {error && <p className="email-error">{error}</p>}
          {success && <p className="email-success">{success}</p>}

          {/* Verify Button */}
          <button
            type="button"
            className="verify-otp-button"
            onClick={handleVerifyOtp}
          >
            Verify OTP
          </button>

          {/* Back Button */}
          <div className="email-navigation">
            <button
              type="button"
              className="email-back-button"
              onClick={() => navigate("/service-provider/register/step-2")}
            >
              <span>←</span> Back
            </button>
          </div>
        </section>

        <p className="email-prototype-notice">
          Prototype only: nothing you enter or upload is sent or saved.
        </p>
      </div>
    </main>
  );
}

export default ProviderStep3;
