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

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [user, setUser] = useState(null);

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
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const res = await api.get("/api/user/me");
      setUser(res.data);
    } catch (err) {
      console.error("Failed to load user", err);
    }
  };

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
    if (oldPassword.trim() === "" || newPassword.trim() === "") {
      alert("new password and old password must be set");
      return;
    }
    try {
      await api.put("/auth/change-password", { oldPassword, newPassword });
      alert("Password changed successfully");
      setOldPassword("");
      setNewPassword("");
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

      {/* Profile */}
      <section className="settings-card">
        <h2>Profile</h2>

        {user ? (
          <div className="profile-section">
            {/* Avatar */}
            <div className="settings-field">
              <label>Avatar{user.avatarUrl}</label>
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <img
                  src={user.avatarUrl || "/default-avatar.png"}
                  alt="Avatar"
                  className="profile-avatar"
                  style={{
                    width: "64px",
                    height: "64px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
                <input
                  type="file"
                  accept="image/*"
                  placeholder="select new profile picture"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;

                    const formData = new FormData();
                    formData.append("avatar", file);

                    try {
                      const res = await api.post("/api/user/avatar", formData, {
                        headers: { "Content-Type": "multipart/form-data" },
                      });

                      setUser((prev) => ({
                        ...prev,
                        avatarUrl: res.data.avatarUrl,
                      }));
                    } catch (err) {
                      alert("Failed to update avatar");
                    }
                  }}
                />
              </div>
            </div>

            {/* Name */}
            <div className="settings-field">
              <label>Name</label>
              <input
                type="text"
                value={user.name || ""}
                onChange={(e) =>
                  setUser((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>

            {/* Email (read-only) */}
            <div className="settings-field">
              <label>Email</label>
              <input type="email" value={user.email} disabled />
            </div>

            <button
              className="settings-btn"
              onClick={async () => {
                try {
                  await api.put("/api/user/update", {
                    name: user.name,
                  });
                  alert("Profile updated");
                } catch (err) {
                  alert("Failed to update profile");
                }
              }}
            >
              Save Profile
            </button>
          </div>
        ) : (
          <p>Loading profile...</p>
        )}
      </section>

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

        <button
          style={{
            width: "80%",
            padding: "14px",
            borderRadius: "10px",
            border: "none",
            background: "linear-gradient(135deg, #6a11cb , #2575fc)",
            color: "white",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "0.2s",
          }}
          onClick={() => setShowPasswordForm(true)}
        >
          Change Password
        </button>
        {showPasswordForm && (
          <section className="settings-card">
            <input
              value={oldPassword}
              placeholder="old password..."
              onChange={(e) => setOldPassword(e.target.vale)}
            />
            <input
              value={newPassword}
              placeholder="new Password..."
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              style={{
                color: "white",
                background: "#217fbc",
                width: "60%",
                cursor: "pointer",
              }}
              onClick={handleChangePassword}
            >
              Save
            </button>
            <button
              style={{
                position: "absolute",
                top: "10px",
                right: "15px",
                background: "transparent",
                border: "none",
                fontSize: "20px",
                cursor: "pointer",
              }}
              onClick={() => setShowPasswordForm(false)}
            >
              ❌
            </button>
          </section>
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
