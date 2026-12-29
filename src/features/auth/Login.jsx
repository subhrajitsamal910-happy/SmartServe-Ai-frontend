import { useLayoutEffect, useState } from "react";
import AuthNavbar from "../../components/layout/AuthNavbar";
import "./Login.css";
import workerImage from "../../assets/images/login-worker.webp";
import { Link, useNavigate, useNavigationType, useSearchParams } from "react-router-dom";
import { findDashboard } from "./demoAccounts";

// Chosen on the role selection page. It only changes the text and gives no access.
const ROLES = {
  customer: { account: "customer account", signUp: "/register" },
  provider: { account: "service provider account", signUp: "/service-provider" },
  admin: { account: "administrator account", signUp: "/register" },
};
const ANY_ROLE = { account: "account", signUp: "/register" };

export default function Login() {
  const [params] = useSearchParams();
  const role = params.get("role");
  const { account, signUp } = Object.hasOwn(ROLES, role) ? ROLES[role] : ANY_ROLE;
  const navigation = useNavigationType();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    if (navigation !== "POP") window.scrollTo(0, 0); // Back and Forward keep their own position
  }, [navigation]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    const dashboard = findDashboard(email, password);
    if (!dashboard) {
      setMessage("Incorrect email or password. Please try again.");
      return;
    }

    window.scrollTo(0, 0); // the dashboard starts at its top, also on phones
    navigate(dashboard);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <AuthNavbar />

        <main className="login-card">
          {/* Left promotional section */}
          <section className="login-visual">
            <img
              src={workerImage}
              alt="Professional handyman holding different tools"
              className="worker-image"
            />

            <div className="visual-overlay">
              <div className="visual-tagline">
                <span></span>
                THE SMARTER WAY TO SERVE
              </div>

              <h2>
                Less admin.
                <br />
                Better service.
              </h2>
            </div>
          </section>

          {/* Right login form */}
          <section className="login-form-section">
            <div className="login-form-content">
              <h1>Welcome back</h1>
              <p className="login-subtitle">
                Log in to your Smart Serve {account}.
              </p>

              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="email">Email</label>

                  <div className="input-wrapper">
                    <svg viewBox="0 0 24 24" fill="none">
                      <rect
                        x="3"
                        y="5"
                        width="18"
                        height="14"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="m4 7 8 6 8-6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                    </svg>

                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>

                  <div className="input-wrapper">
                    <svg viewBox="0 0 24 24" fill="none">
                      <rect
                        x="4"
                        y="10"
                        width="16"
                        height="11"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M8 10V7a4 4 0 0 1 8 0v3"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M12 14v3"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                    </svg>

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <svg viewBox="0 0 24 24" fill="none">
                          <path
                            d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                          <path
                            d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9 7-.2 1-1 2.3-2.2 3.5M6.2 6.2C3.9 7.7 2.3 10 2 12c.5 2.5 4 7 10 7 1.2 0 2.3-.2 3.3-.6"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none">
                          <path
                            d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          />
                          <circle
                            cx="12"
                            cy="12"
                            r="3"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="login-options">
                  <p>
                    Don't have an account? <Link to={signUp}>Sign up</Link>
                  </p>

                  <Link to="/forgot-password">Forgot password?</Link>
                </div>

                {message && (
                  <p className="login-message" role="status">
                    {message}
                  </p>
                )}

                <button type="submit" className="login-button">
                  Log in
                  <span>→</span>
                </button>
              </form>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
