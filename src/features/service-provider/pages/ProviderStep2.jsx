import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ProviderStep2.css";
import ThemeToggle from "../../../theme/ThemeToggle";

function ProviderStep2() {
  const navigate = useNavigate();

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const validateFile = (file, allowedTypes) => {
    if (!file) return "Please select a file.";
    if (!allowedTypes.includes(file.type)) {
      return "Please upload a valid JPG or PNG file.";
    }
    if (file.size > MAX_FILE_SIZE) {
      return "File size must not exceed 5MB.";
    }
    return "";
  };

  const handleProfileChange = (event) => {
    const file = event.target.files[0];
    setProfilePhoto(file || null);

    setErrors((prev) => ({
      ...prev,
      profilePhoto: file ? validateFile(file, ["image/jpeg", "image/png"]) : "",
    }));
  };

  const handleAadhaarChange = (event) => {
    const file = event.target.files[0];
    setAadhaarFile(file || null);

    setErrors((prev) => ({
      ...prev,
      aadhaarFile: file ? validateFile(file, ["image/jpeg", "image/png"]) : "",
    }));
  };

  const handleNext = () => {
    const newErrors = {};

    if (!profilePhoto) {
      newErrors.profilePhoto = "Please upload your profile photo.";
    } else {
      newErrors.profilePhoto = validateFile(profilePhoto, [
        "image/jpeg",
        "image/png",
      ]);
    }

    if (!aadhaarFile) {
      newErrors.aadhaarFile = "Please upload your Aadhaar ID.";
    } else {
      newErrors.aadhaarFile = validateFile(aadhaarFile, [
        "image/jpeg",
        "image/png",
      ]);
    }

    if (!agreed) {
      newErrors.agreed = "Please accept the Terms & Conditions.";
    }

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some(Boolean);

    if (!hasErrors) {
      navigate("/service-provider/register/step-3");
    }
  };

  return (
    <main className="provider-documents-page">
      {/* Header */}
      <header className="provider-documents-header">
        <div className="documents-brand">
          <div className="documents-brand-icon">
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

      <div className="provider-documents-container">
        {/* Progress Steps */}
        <div className="documents-progress">
          <div className="progress-step completed">
            <div className="progress-line"></div>
            <span>Details</span>
          </div>

          <div className="progress-step active">
            <div className="progress-line"></div>
            <span>Documents</span>
          </div>

          <div className="progress-step">
            <div className="progress-line"></div>
            <span>Email</span>
          </div>

          <div className="progress-step">
            <div className="progress-line"></div>
            <span>Password</span>
          </div>
        </div>

        {/* Form Card */}
        <section className="provider-documents-card">
          <div className="upload-section">
            <label className="upload-heading">
              Upload profile photo <span>*</span>
            </label>

            <div className="file-upload-box">
              <p>JPG or PNG, max 5MB</p>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={handleProfileChange}
              />
              {profilePhoto && (
                <small className="selected-file">
                  Selected: {profilePhoto.name}
                </small>
              )}
            </div>

            {errors.profilePhoto && (
              <p className="upload-error">{errors.profilePhoto}</p>
            )}
          </div>

          <div className="upload-section">
            <label className="upload-heading">
              Upload Aadhaar ID <span>*</span>
            </label>

            <div className="file-upload-box">
              <p>Front or back, max 5MB</p>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={handleAadhaarChange}
              />
              {aadhaarFile && (
                <small className="selected-file">
                  Selected: {aadhaarFile.name}
                </small>
              )}
            </div>

            {errors.aadhaarFile && (
              <p className="upload-error">{errors.aadhaarFile}</p>
            )}
          </div>

          {/* Terms and Conditions */}
          <div className="terms-section">
            <h2>Terms &amp; Conditions</h2>

            <div className="terms-description">
              By registering, you agree to our terms and conditions, privacy
              policy and platform rules. You confirm that all information
              provided is true and accurate.
            </div>

            <label className="terms-checkbox">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => {
                  setAgreed(event.target.checked);
                  setErrors((prev) => ({ ...prev, agreed: "" }));
                }}
              />
              <span>I agree to the Terms &amp; Conditions</span>
            </label>

            {errors.agreed && <p className="upload-error">{errors.agreed}</p>}
          </div>

          {/* Navigation Buttons */}
          <div className="documents-navigation">
            <button
              type="button"
              className="documents-back-button"
              onClick={() => navigate("/service-provider/register/step-1")}
            >
              <span>←</span> Back
            </button>

            <button
              type="button"
              className="documents-next-button"
              onClick={handleNext}
            >
              Next <span>→</span>
            </button>
          </div>
        </section>

        <p className="documents-prototype-notice">
          Prototype only: nothing you enter or upload is sent or saved.
        </p>
      </div>
    </main>
  );
}

export default ProviderStep2;
