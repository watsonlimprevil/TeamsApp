import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function AppSettings() {
  const navigate = useNavigate();

  const [preferences, setPreferences] = useState({
    theme: "dark",
    accentColor: "#6366f1",
  });

  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
  });

  // -------------------------------
  // LOAD SETTINGS
  // -------------------------------

  const loadSettings = async () => {
    try {
      const res = await api.get("/settings/global");
      const data = res.data;

      // Extract values with safe fallbacks
      const theme = data.preferences?.theme || "dark";
      const accent = data.preferences?.accentColor || "#6366f1";

      // Update state with guaranteed valid values
      setPreferences({ theme, accentColor: accent });

      // Apply theme + accent safely
      applyTheme(theme);
      applyAccent(accent);
    } catch (err) {
      console.error("Failed to load settings", err);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // -------------------------------
  // THEME + ACCENT APPLY
  // -------------------------------

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
  };

  const applyAccent = (color) => {
    document.documentElement.style.setProperty("--accent-color", color);
  };

  // -------------------------------
  // HANDLERS
  // -------------------------------

  const handleSavePreferences = async () => {
    try {
      await api.put("/settings/global", { preferences });
      applyTheme(preferences.theme);
      applyAccent(preferences.accentColor);
      alert("Preferences saved");
    } catch (err) {
      alert("Failed to save preferences");
    }
  };

  const handleChangePassword = async () => {
    try {
      await api.put("/auth/change-password", passwordForm);
      alert("Password changed successfully");
      setPasswordForm({ oldPassword: "", newPassword: "" });
      setShowPasswordForm(false);
    } catch (err) {
      alert("Failed to change password");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    navigate("/");
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete("/auth/delete-account");
      localStorage.clear();
      navigate("/");
    } catch (err) {
      alert("Failed to delete account");
    }
  };

  const handleGoBack = () => {
    navigate("/dashboard");
  };

  // -------------------------------
  // JSX
  // -------------------------------

  return (
    <div className="settings-page">
      <button className="back-btn" onClick={handleGoBack}>
        ← Back
      </button>

      <h1 className="settings-title">Settings</h1>

      {/* Preferences */}
      <section className="settings-card">
        <h2>Appearance</h2>

        <div className="settings-field">
          <label>Theme</label>
          <select
            value={preferences.theme}
            onChange={(e) => {
              const theme = e.target.value;
              setPreferences({ ...preferences, theme });
              applyTheme(theme);
            }}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </select>
        </div>

        <div className="settings-field">
          <label>Accent Color</label>
          <input
            type="color"
            value={preferences.accentColor}
            onChange={(e) => {
              const color = e.target.value;
              setPreferences({ ...preferences, accentColor: color });
              applyAccent(color);
            }}
          />
        </div>

        <button className="settings-btn" onClick={handleSavePreferences}>
          Save Appearance
        </button>
      </section>

      {/* Account */}
      <section className="settings-card">
        <h2>Account</h2>

        {!showPasswordForm && (
          <button
            className="settings-btn"
            onClick={() => setShowPasswordForm(true)}
          >
            Change Password
          </button>
        )}

        {showPasswordForm && (
          <div className="password-form">
            <div className="settings-field">
              <label>Old Password</label>
              <input
                type="password"
                value={passwordForm.oldPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    oldPassword: e.target.value,
                  })
                }
              />
            </div>

            <div className="settings-field">
              <label>New Password</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: e.target.value,
                  })
                }
              />
            </div>
            <button onClick={handleChangePassword}>Change Password</button>

            <button className="settings-btn" onClick={handleChangePassword}>
              Save Password
            </button>

            <button
              className="settings-btn secondary"
              onClick={() => setShowPasswordForm(false)}
            >
              Cancel
            </button>
          </div>
        )}

        <button className="settings-btn" onClick={handleLogout}>
          Logout
        </button>

        <button className="danger-btn" onClick={handleDeleteAccount}>
          Delete Account
        </button>
      </section>
    </div>
  );
}
