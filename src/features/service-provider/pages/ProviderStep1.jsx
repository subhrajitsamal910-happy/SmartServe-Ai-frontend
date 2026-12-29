import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ProviderStep1.css";
import ThemeToggle from "../../../theme/ThemeToggle";

function ProviderStep1() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    alternateMobile: "",
    businessName: "",
    businessType: "",
    gstNumber: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    category: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!/^[0-9]{10}$/.test(formData.mobile)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(formData.pinCode)) {
      alert("Please enter a valid 6-digit PIN code.");
      return;
    }

    navigate("/service-provider/register/step-2");
  };

  return (
    <main className="provider-step1-page">
      <header className="provider-step1-header">
        <div className="provider-step1-logo">
          <div className="provider-step1-logo-icon">
            <svg viewBox="0 0 48 48" fill="none">
              <path
                d="M8 17L24 8L40 17L24 26L8 17Z"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M8 25L24 34L40 25M8 33L24 42L40 33"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1>Smart Serve</h1>
        </div>
        <ThemeToggle onDark className="theme-toggle-end" />
      </header>

      <div className="provider-step1-container">
        <div className="provider-progress">
          {["Details", "Documents", "Email", "Password"].map((step, index) => (
            <div
              className={`provider-progress-step ${
                index === 0 ? "active" : ""
              }`}
              key={step}
            >
              <div className="provider-progress-line" />
              <span>{step}</span>
            </div>
          ))}
        </div>

        <form className="provider-step1-card" onSubmit={handleSubmit}>
          <section className="provider-form-section">
            <h2>Personal details</h2>

            <div className="provider-form-grid">
              <div className="provider-form-group">
                <label htmlFor="fullName">Full Name *</label>
                <input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="provider-form-group">
                <label htmlFor="mobile">Mobile Number (+91) *</label>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="10-digit number"
                  maxLength="10"
                  inputMode="numeric"
                  required
                />
              </div>

              <div className="provider-form-group">
                <label htmlFor="alternateMobile">
                  Alternate Mobile (optional)
                </label>
                <input
                  id="alternateMobile"
                  name="alternateMobile"
                  type="tel"
                  value={formData.alternateMobile}
                  onChange={handleChange}
                  placeholder="Enter alternate mobile"
                  maxLength="10"
                  inputMode="numeric"
                />
              </div>
            </div>
          </section>

          <section className="provider-form-section">
            <h2>Business details</h2>

            <div className="provider-form-grid">
              <div className="provider-form-group">
                <label htmlFor="businessName">Business Name *</label>
                <input
                  id="businessName"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="Enter business name"
                  required
                />
              </div>

              <div className="provider-form-group">
                <label htmlFor="businessType">Business Type *</label>
                <select
                  id="businessType"
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select business type</option>
                  <option value="individual">Individual</option>
                  <option value="proprietorship">Sole Proprietorship</option>
                  <option value="partnership">Partnership</option>
                  <option value="llp">LLP</option>
                  <option value="private-limited">Private Limited</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="provider-form-group">
                <label htmlFor="gstNumber">GST Number (optional)</label>
                <input
                  id="gstNumber"
                  name="gstNumber"
                  value={formData.gstNumber}
                  onChange={handleChange}
                  placeholder="Enter GST number"
                  maxLength="15"
                />
              </div>
            </div>
          </section>

          <section className="provider-form-section">
            <h2>Address details</h2>

            <div className="provider-form-grid">
              <div className="provider-form-group full-width">
                <label htmlFor="address">Address *</label>
                <input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  required
                />
              </div>

              <div className="provider-form-group">
                <label htmlFor="city">City *</label>
                <input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  required
                />
              </div>

              <div className="provider-form-group">
                <label htmlFor="state">State *</label>
                <select
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select state</option>
                  {[
                    "Andhra Pradesh",
                    "Arunachal Pradesh",
                    "Assam",
                    "Bihar",
                    "Chhattisgarh",
                    "Goa",
                    "Gujarat",
                    "Haryana",
                    "Himachal Pradesh",
                    "Jharkhand",
                    "Karnataka",
                    "Kerala",
                    "Madhya Pradesh",
                    "Maharashtra",
                    "Manipur",
                    "Meghalaya",
                    "Mizoram",
                    "Nagaland",
                    "Odisha",
                    "Punjab",
                    "Rajasthan",
                    "Sikkim",
                    "Tamil Nadu",
                    "Telangana",
                    "Tripura",
                    "Uttar Pradesh",
                    "Uttarakhand",
                    "West Bengal",
                    "Delhi",
                    "Jammu and Kashmir",
                    "Ladakh",
                  ].map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>

              <div className="provider-form-group">
                <label htmlFor="pinCode">PIN Code *</label>
                <input
                  id="pinCode"
                  name="pinCode"
                  type="text"
                  value={formData.pinCode}
                  onChange={handleChange}
                  placeholder="Enter PIN code"
                  maxLength="6"
                  inputMode="numeric"
                  required
                />
              </div>
            </div>
          </section>

          <section className="provider-form-section provider-category-section">
            <h2>Service category</h2>

            <div className="provider-form-group full-width">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select service category</option>
                <option value="home-services">Home Services</option>
                <option value="beauty-wellness">Beauty & Wellness</option>
                <option value="education">Education & Training</option>
                <option value="events">Events & Photography</option>
                <option value="automotive">Automotive Services</option>
                <option value="repairs">Repairs & Maintenance</option>
                <option value="other">Other</option>
              </select>
            </div>
          </section>

          <div className="provider-step1-actions">
            <button
              type="button"
              className="provider-back-button"
              onClick={() => navigate("/service-provider")}
            >
              ← Back
            </button>

            <button type="submit" className="provider-next-button">
              Next →
            </button>
          </div>
        </form>

        <p className="provider-step1-notice">
          Prototype only: nothing you enter or upload is sent or saved.
        </p>
      </div>
    </main>
  );
}

export default ProviderStep1;
