import { useState } from "react";
import api from "../api/axios";

export default function AppSettings() {
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
  });

  // -------------------------------
  // ACCOUNT HANDLERS (clean architecture)
  // -------------------------------

  const handleChangePassword = async () => {
    try {
      await api.put("/auth/change-password", passwordForm);
      alert("Password changed successfully");
      setPasswordForm({ oldPassword: "", newPassword: "" });
    } catch (err) {
      alert("Failed to change password");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    window.location.href = "/";
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete("/auth/delete-account");
      localStorage.clear();
      window.location.href = "/";
    } catch (err) {
      alert("Failed to delete account");
    }
  };

  // -------------------------------
  // JSX
  // -------------------------------

  return (
    <section className="settings-section">
      <h2>Account</h2>

      <div className="settings-field">
        <label>Old Password</label>
        <input
          type="password"
          value={passwordForm.oldPassword}
          onChange={(e) =>
            setPasswordForm({ ...passwordForm, oldPassword: e.target.value })
          }
        />
      </div>

      <div className="settings-field">
        <label>New Password</label>
        <input
          type="password"
          value={passwordForm.newPassword}
          onChange={(e) =>
            setPasswordForm({ ...passwordForm, newPassword: e.target.value })
          }
        />
      </div>

      <button className="settings-btn" onClick={handleChangePassword}>
        Change Password
      </button>

      <button className="settings-btn" onClick={handleLogout}>
        Logout
      </button>

      <button className="danger-btn" onClick={handleDeleteAccount}>
        Delete Account
      </button>
    </section>
  );
}
