import { useState } from "react";
import { Link } from "react-router-dom";
import AuthNavbar from "../../components/layout/AuthNavbar";
import "./ForgotPassword.css";
import { useNavigate } from "react-router-dom";

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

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

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [otpRequested, setOtpRequested] = useState(false);

  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  const handleResendOTP = () => {
    if (!email.trim()) {
      showMessage("Please enter your email address first.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage("Please enter a valid email address.");
      return;
    }

    setOtpRequested(true);
    showMessage(
      "OTP request recorded. Email delivery will be enabled during backend integration.",
      "success",
    );
  };

  const navigate = useNavigate();

  const handleVerify = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      showMessage("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage("Please enter a valid email address.");
      return;
    }

    if (!otp.trim()) {
      showMessage("Please enter the OTP.");
      return;
    }

    if (!/^[0-9]{6}$/.test(otp)) {
      showMessage("Please enter a valid 6-digit OTP.");
      return;
    }

    showMessage(
      "OTP format verified. Actual OTP verification will be enabled during backend integration.",
      "success",
    );
  };
  navigate("/reset-password");
  return (
    <div className="forgot-page">
      <div className="forgot-container">
        <AuthNavbar showSignIn />

        <main className="forgot-card">
          <div className="forgot-heading">
            <h1>Forgot password?</h1>
            <p>Enter your email and the OTP sent to it.</p>
          </div>

          <form onSubmit={handleVerify}>
            <div className="forgot-form-group">
              <label htmlFor="forgot-email">Email</label>

              <div className="forgot-input-wrapper">
                <MailIcon />

                <input
                  id="forgot-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage("");
                  }}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="forgot-form-group">
              <label htmlFor="forgot-otp">OTP</label>

              <div className="forgot-input-wrapper">
                <LockIcon />

                <input
                  id="forgot-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter the OTP"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setMessage("");
                  }}
                  autoComplete="one-time-code"
                  required
                />
              </div>

              <div className="forgot-resend">
                <span>Didn't get the code?</span>

                <button type="button" onClick={handleResendOTP}>
                  Resend OTP
                </button>
              </div>
            </div>

            {message && (
              <p className={`forgot-message ${messageType}`} role="status">
                {message}
              </p>
            )}

            <button type="submit" className="forgot-verify-button">
              Verify
              <span>→</span>
            </button>
          </form>

          <div className="forgot-back">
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
