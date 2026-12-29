import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/MyProfile.css";
import logo from "../../../assets/images/smart-serve-logo.png";
import ThemeToggle from "../../../theme/ThemeToggle";

const initialProfile = {
  name: "HAPPY",
  email: "happy910@gmail.com",
  mobile: "+91 98765 43210",
  location: "Bhubaneswar, Odisha",
  address: "Plot No. 123, Bapuji Nagar, Bhubaneswar, Odisha - 751009",
};

const navItems = [
  { label: "Dashboard", icon: "⌂", path: "/customer/dashboard" },
  { label: "Browse Services", icon: "⌕", path: "/customer/browse-services" },
  { label: "My Bookings", icon: "▦", path: "/customer/bookings" },
  { label: "Payments", icon: "▣", path: "/customer/payments" },
  { label: "Reviews & Ratings", icon: "★", path: "/customer/reviews" },
  {
    label: "Notifications",
    icon: "♟",
    path: "/customer/notifications",
    badge: 3,
  },
  { label: "My Profile", icon: "♙", path: "/customer/profile" },
  { label: "Customer Support", icon: "☏", path: "/customer/support" },
];

const preferenceOptions = [
  { label: "Home Cleaning", icon: "⌂" },
  { label: "Plumbing", icon: "🔧" },
  { label: "Electrical", icon: "ϟ" },
  { label: "Car Services", icon: "🚘" },
  { label: "Pet Care", icon: "🐾" },
];

function MyProfile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(initialProfile);
  const [photo, setPhoto] = useState("");
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [preferences, setPreferences] = useState([
    "Home Cleaning",
    "Plumbing",
    "Electrical",
    "Car Services",
    "Pet Care",
  ]);
  const [activeSetting, setActiveSetting] = useState("");
  const [settingValue, setSettingValue] = useState("");
  const [message, setMessage] = useState("");

  const updateProfile = (field, value) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Please choose an image smaller than 5MB.");
      return;
    }

    setPhoto(URL.createObjectURL(file));
    setMessage("Profile photo updated in this preview.");
  };

  const togglePreference = (label) => {
    setPreferences((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label],
    );
  };

  const openSetting = (setting) => {
    setActiveSetting(setting);
    setSettingValue("");
    setMessage("");
  };

  const saveSetting = (event) => {
    event.preventDefault();

    if (!settingValue.trim()) {
      setMessage("Please enter a value.");
      return;
    }

    const fieldMap = {
      "Update Email": "email",
      "Update Mobile Number": "mobile",
      "Update Address": "address",
    };

    const field = fieldMap[activeSetting];

    if (field) {
      updateProfile(field, settingValue);
    }

    setActiveSetting("");
    setSettingValue("");
    setMessage("Your changes are updated in this preview.");
  };

  return (
    <div className="profile-dashboard">
      <aside className="profile-sidebar">
        <div className="customer-sidebar-brand">
          <img
            src={logo}
            alt="Smart Serve AI Logo"
            className="customer-brand-logo"
          />
        </div>

        <nav className="profile-sidebar-nav">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={`profile-nav-link ${
                item.label === "My Profile" ? "active" : ""
              }`}
            >
              <span className="profile-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && (
                <span className="profile-nav-badge">{item.badge}</span>
              )}
            </Link>
          ))}
        </nav>

        <button className="profile-logout-button" onClick={() => navigate("/login")}>
          ⇥ <span>Logout</span>
        </button>
      </aside>

      <main className="profile-main">
        <header className="profile-topbar">
          <div className="profile-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search for services..."
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  navigate("/customer/browse-services");
                }
              }}
            />
          </div>

          <div className="profile-topbar-actions">
            <ThemeToggle />
            <button
              className="profile-notification-button"
              onClick={() => navigate("/customer/notifications")}
              aria-label="Notifications"
            >
              ♟<span>3</span>
            </button>

            <button
              className="profile-user-button"
              onClick={() => setMessage("You are viewing your profile.")}
            >
              <span className="profile-small-avatar">
                {photo ? <img src={photo} alt="Profile" /> : "H"}
              </span>
              <strong>HAPPY</strong>
              <span>⌄</span>
            </button>
          </div>
        </header>

        <div className="profile-content">
          {/* PROFILE BANNER */}
          <section className="profile-banner">
            <div className="profile-banner-avatar">
              {photo ? (
                <img src={photo} alt="Customer profile" />
              ) : (
                <span>H</span>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile photo"
              >
                📷
              </button>
            </div>

            <div>
              <h1>My Profile</h1>
              <p>Manage your personal information and preferences</p>
            </div>
          </section>

          {message && (
            <div className="profile-message" role="status">
              {message}
              <button onClick={() => setMessage("")}>×</button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            hidden
            onChange={handlePhotoChange}
          />

          <div className="profile-cards-grid">
            {/* PERSONAL INFORMATION */}
            <section className="profile-card personal-info-card">
              <div className="profile-card-heading">
                <h2>
                  <span>♟</span> Personal Information
                </h2>
                <button
                  className="profile-edit-button"
                  onClick={() => setEditingPersonal((value) => !value)}
                >
                  ✎ {editingPersonal ? "Cancel" : "Edit"}
                </button>
              </div>

              <div className="personal-info-content">
                <div className="profile-photo-column">
                  <div className="profile-large-avatar">
                    {photo ? (
                      <img src={photo} alt="Customer profile" />
                    ) : (
                      <span>H</span>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Change profile photo"
                    >
                      📷
                    </button>
                  </div>

                  <button
                    className="change-photo-button"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Change Photo
                  </button>
                </div>

                <div className="personal-info-details">
                  {editingPersonal ? (
                    <>
                      <label>
                        Full Name
                        <input
                          value={profile.name}
                          onChange={(e) =>
                            updateProfile("name", e.target.value)
                          }
                        />
                      </label>
                      <label>
                        Email Address
                        <input
                          type="email"
                          value={profile.email}
                          onChange={(e) =>
                            updateProfile("email", e.target.value)
                          }
                        />
                      </label>
                      <label>
                        Mobile Number
                        <input
                          value={profile.mobile}
                          onChange={(e) =>
                            updateProfile("mobile", e.target.value)
                          }
                        />
                      </label>
                      <label>
                        Location
                        <input
                          value={profile.location}
                          onChange={(e) =>
                            updateProfile("location", e.target.value)
                          }
                        />
                      </label>
                      <button
                        className="profile-save-button"
                        onClick={() => {
                          setEditingPersonal(false);
                          setMessage(
                            "Personal information updated in this preview.",
                          );
                        }}
                      >
                        Save Changes
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="profile-detail-row">
                        <span className="profile-detail-icon">♟</span>
                        <div>
                          <small>Full Name</small>
                          <strong>{profile.name}</strong>
                        </div>
                      </div>

                      <div className="profile-detail-row">
                        <span className="profile-detail-icon">✉</span>
                        <div>
                          <small>Email Address</small>
                          <strong>{profile.email}</strong>
                        </div>
                      </div>

                      <div className="profile-detail-row">
                        <span className="profile-detail-icon">☎</span>
                        <div>
                          <small>Mobile Number</small>
                          <strong>{profile.mobile}</strong>
                        </div>
                      </div>

                      <div className="profile-detail-row">
                        <span className="profile-detail-icon">●</span>
                        <div>
                          <small>Location</small>
                          <strong>{profile.location}</strong>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* ACCOUNT SETTINGS */}
            <section className="profile-card account-settings-card">
              <div className="profile-card-heading">
                <h2>
                  <span>⚙</span> Account Settings
                </h2>
              </div>

              {[
                { label: "Change Password", icon: "🔒" },
                { label: "Update Email", icon: "✉" },
                { label: "Update Mobile Number", icon: "☎" },
                { label: "Update Address", icon: "●" },
              ].map((setting) => (
                <button
                  key={setting.label}
                  className="account-setting-row"
                  onClick={() => openSetting(setting.label)}
                >
                  <span>{setting.icon}</span>
                  <strong>{setting.label}</strong>
                  <b>›</b>
                </button>
              ))}
            </section>

            {/* ADDRESS DETAILS */}
            <section className="profile-card address-details-card">
              <div className="profile-card-heading">
                <h2>
                  <span>⌂</span> Address Details
                </h2>
                <button
                  className="profile-edit-button"
                  onClick={() => setEditingAddress((value) => !value)}
                >
                  ✎ {editingAddress ? "Cancel" : "Edit"}
                </button>
              </div>

              {editingAddress ? (
                <div className="address-edit-area">
                  <textarea
                    value={profile.address}
                    onChange={(e) => updateProfile("address", e.target.value)}
                    rows="3"
                  />
                  <button
                    className="profile-save-button"
                    onClick={() => {
                      setEditingAddress(false);
                      setMessage("Address updated in this preview.");
                    }}
                  >
                    Save Address
                  </button>
                </div>
              ) : (
                <div className="address-display">
                  <span className="address-pin">●</span>
                  <p>{profile.address}</p>
                </div>
              )}
            </section>

            {/* PREFERENCES */}
            <section className="profile-card preferences-card">
              <div className="profile-card-heading">
                <h2>
                  <span>♥</span> Preferences
                </h2>
              </div>

              <div className="profile-preferences-list">
                {preferenceOptions.map((item) => (
                  <button
                    key={item.label}
                    className={`preference-chip ${
                      preferences.includes(item.label) ? "selected" : ""
                    }`}
                    onClick={() => togglePreference(item.label)}
                  >
                    <span>{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="preferences-hint">
                Select the services you're interested in.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* ACCOUNT SETTING MODAL */}
      {activeSetting && (
        <div className="profile-modal-overlay">
          <form className="profile-modal" onSubmit={saveSetting}>
            <button
              type="button"
              className="profile-modal-close"
              onClick={() => setActiveSetting("")}
            >
              ×
            </button>

            <h2>{activeSetting}</h2>
            <p>
              {activeSetting === "Change Password"
                ? "Enter your new password."
                : `Enter your new ${activeSetting.replace("Update ", "").toLowerCase()}.`}
            </p>

            <input
              autoFocus
              type={activeSetting === "Change Password" ? "password" : "text"}
              value={settingValue}
              onChange={(e) => setSettingValue(e.target.value)}
              placeholder={
                activeSetting === "Change Password"
                  ? "New password"
                  : "Enter new value"
              }
              required
            />

            <button className="profile-save-button" type="submit">
              Save Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default MyProfile;
