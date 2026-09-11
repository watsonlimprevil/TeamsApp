import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SettingsPage() {
  const navigate = useNavigate();

  // Which section is active
  const [section, setSection] = useState("profile");

  return (
    <div className="settings-container">
      {/* Header */}
      <div className="settings-header">
        <h1>Settings</h1>
        <button onClick={() => navigate("/kanbanboard")}>
          Back to Dashboard
        </button>
      </div>

      {/* Layout */}
      <div className="settings-layout">
        {/* Sidebar */}
        <aside className="settings-sidebar">
          <ul>
            <li
              className={section === "profile" ? "active" : ""}
              onClick={() => setSection("profile")}
            >
              Profile
            </li>

            <li
              className={section === "workspace" ? "active" : ""}
              onClick={() => setSection("workspace")}
            >
              Workspace
            </li>

            <li
              className={section === "projects" ? "active" : ""}
              onClick={() => setSection("projects")}
            >
              Projects
            </li>

            <li
              className={section === "tasks" ? "active" : ""}
              onClick={() => setSection("tasks")}
            >
              Tasks
            </li>

            <li
              className={section === "notes" ? "active" : ""}
              onClick={() => setSection("notes")}
            >
              Notes
            </li>

            <li
              className={section === "appearance" ? "active" : ""}
              onClick={() => setSection("appearance")}
            >
              Appearance
            </li>

            <li
              className={section === "integrations" ? "active" : ""}
              onClick={() => setSection("integrations")}
            >
              Integrations
            </li>

            <li
              className={section === "ai" ? "active" : ""}
              onClick={() => setSection("ai")}
            >
              AI Assistant
            </li>

            <li
              className={section === "danger" ? "active" : ""}
              onClick={() => setSection("danger")}
            >
              Danger Zone
            </li>
          </ul>
        </aside>

        {/* Content Panel */}
        <main className="settings-content">
          {section === "profile" && <h2>Profile Settings</h2>}
          {section === "workspace" && <h2>Workspace Settings</h2>}
          {section === "projects" && <h2>Manage Projects</h2>}
          {section === "tasks" && <h2>Manage Tasks</h2>}
          {section === "notes" && <h2>Notes & Documentation</h2>}
          {section === "appearance" && <h2>Appearance Settings</h2>}
          {section === "integrations" && <h2>Integrations</h2>}
          {section === "ai" && <h2>AI Assistant</h2>}
          {section === "danger" && <h2>Danger Zone</h2>}
        </main>
      </div>
    </div>
  );
}
