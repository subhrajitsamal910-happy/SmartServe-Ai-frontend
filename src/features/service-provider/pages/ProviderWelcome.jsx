import React, { useEffect } from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import serviceProviderImage from "../../../assets/images/service-provider.png";
import "../styles/ProviderWelcome.css";
import ThemeToggle from "../../../theme/ThemeToggle";

function ProviderWelcome() {
  const navigate = useNavigate();
  const navigation = useNavigationType();

  useEffect(() => {
    if (navigation !== "POP") window.scrollTo(0, 0);
  }, [navigation]);

  const handleStartRegistration = () => {
    navigate("/service-provider/register/step-1");
  };

  return (
    <main className="provider-welcome-page">
      <ThemeToggle className="theme-toggle-corner" />
      <section className="provider-welcome-card">
        {/* Left Content */}
        <div className="provider-welcome-content">
          {/* Logo */}
          <div className="provider-brand">
            <div className="provider-brand-icon">
              <svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M8 35 L40 7 L72 35"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M17 31 V69 H34 L43 60 L53 69 H63 V31"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M29 43 L42 30 C44 28 47 29 48 31 L51 35 C52 37 51 40 49 41 L36 54 L27 57 Z"
                  fill="currentColor"
                />
              </svg>
            </div>

            <div className="provider-brand-text">
              <h2>Smart Serve AI</h2>
              <p>Connect • Hire • Grow</p>
            </div>
          </div>

          {/* Welcome Heading */}
          <div className="provider-welcome-text">
            <h1>
              Join as a Service
              <br />
              Provider
            </h1>

            <p className="provider-welcome-description">
              Showcase your skills, grow your business and
              <br className="desktop-break" />
              get more customers!
            </p>
          </div>

          {/* Benefits */}
          <ul className="provider-benefits">
            <li>
              <span className="benefit-check">✓</span>
              Trusted Platform
            </li>

            <li>
              <span className="benefit-check">✓</span>
              Secure &amp; Reliable
            </li>

            <li>
              <span className="benefit-check">✓</span>
              Grow Your Business
            </li>
          </ul>
        </div>

        {/* Right Content */}
        <div className="provider-welcome-side">
          <img
            src={serviceProviderImage}
            alt="Service Provider"
            className="provider-illustration"
          />

          <button
            type="button"
            className="provider-start-button"
            onClick={handleStartRegistration}
          >
            Start Registration
            <span>→</span>
          </button>
        </div>
      </section>

      <p className="provider-prototype-notice">
        Prototype only: nothing you enter or upload is sent or saved.
      </p>
    </main>
  );
}

export default ProviderWelcome;
