import { Link } from "react-router-dom";
import AuthNavbar from "../../components/layout/AuthNavbar";
import "./PasswordResetSuccess.css";

export default function PasswordResetSuccess() {
  return (
    <div className="success-page">
      <div className="success-container">
        <AuthNavbar showSignIn />

        <main className="success-card">
          <div className="success-content">
            <div className="success-icon">
              <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M24 51L43 69L78 32"
                  stroke="#21152D"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h1>Password reset successfully</h1>
          </div>
        </main>
      </div>
    </div>
  );
}
