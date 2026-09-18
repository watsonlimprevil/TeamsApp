import { useState, useEffect } from "react";
import axios from "axios";

export default function AppSettings() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    avatarUrl: "",
  });

  const [preferences, setPreferences] = useState({
    theme: "light",
    accentColor: "#6366f1",
  });

  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    taskUpdates: true,
    teamInvites: true,
  });

  const [aiSettings, setAiSettings] = useState({
    aiAssistantEnabled: true,
  });

  // Fetch user settings on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await axios.get("/api/settings/global");
        const data = res.data;

        setProfile(data.profile);
        setPreferences(data.preferences);
        setNotifications(data.notifications);
        setAiSettings(data.aiSettings);
      } catch (err) {
        console.error("Failed to load settings", err);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async () => {
    try {
      await axios.put("/api/settings/global", {
        profile,
        preferences,
        notifications,
        aiSettings,
      });

      alert("Settings saved successfully");
    } catch (err) {
      console.error("Failed to save settings", err);
      alert("Failed to save settings");
    }
  };

  return (
    <div className="settings-page">
      <h1 className="settings-title">Settings</h1>

      {/* Profile Section */}
      <section className="settings-section">
        <h2>Profile</h2>

        <div className="settings-field">
          <label>Name</label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
        </div>

        <div className="settings-field">
          <label>Email</label>
          <input
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          />
        </div>

        <div className="settings-field">
          <label>Avatar URL</label>
          <input
            type="text"
            value={profile.avatarUrl}
            onChange={(e) =>
              setProfile({ ...profile, avatarUrl: e.target.value })
            }
          />
        </div>
      </section>

      {/* Preferences Section */}
      <section className="settings-section">
        <h2>Preferences</h2>

        <div className="settings-field">
          <label>Theme</label>
          <select
            value={preferences.theme}
            onChange={(e) =>
              setPreferences({ ...preferences, theme: e.target.value })
            }
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>

        <div className="settings-field">
          <label>Accent Color</label>
          <input
            type="color"
            value={preferences.accentColor}
            onChange={(e) =>
              setPreferences({
                ...preferences,
                accentColor: e.target.value,
              })
            }
          />
        </div>
      </section>

      {/* Notifications Section */}
      <section className="settings-section">
        <h2>Notifications</h2>

        <div className="settings-toggle">
          <label>Email Updates</label>
          <input
            type="checkbox"
            checked={notifications.emailUpdates}
            onChange={(e) =>
              setNotifications({
                ...notifications,
                emailUpdates: e.target.checked,
              })
            }
          />
        </div>

        <div className="settings-toggle">
          <label>Task Updates</label>
          <input
            type="checkbox"
            checked={notifications.taskUpdates}
            onChange={(e) =>
              setNotifications({
                ...notifications,
                taskUpdates: e.target.checked,
              })
            }
          />
        </div>

        <div className="settings-toggle">
          <label>Team Invites</label>
          <input
            type="checkbox"
            checked={notifications.teamInvites}
            onChange={(e) =>
              setNotifications({
                ...notifications,
                teamInvites: e.target.checked,
              })
            }
          />
        </div>
      </section>

      {/* AI Assistant Section */}
      <section className="settings-section">
        <h2>AI Assistant</h2>

        <div className="settings-toggle">
          <label>Enable AI Assistant</label>
          <input
            type="checkbox"
            checked={aiSettings.aiAssistantEnabled}
            onChange={(e) =>
              setAiSettings({
                ...aiSettings,
                aiAssistantEnabled: e.target.checked,
              })
            }
          />
        </div>
      </section>

      {/* Save Button */}
      <button className="settings-save-btn" onClick={handleSave}>
        Save Settings
      </button>
    </div>
  );
}
