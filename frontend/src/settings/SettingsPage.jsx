import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AIAssistantSettings from "./AIAssistantSettings";
import WorkspaceSettings from "./WorskspaceSettings";
import ProfileSettings from "./ProfileSettings";
import ProjectSettings from "./ProjectSettings";
import TaskSettings from "./TaskSettings";
import DangerZoneSettings from "./DangerZoneSettings";
import AppearanceSettings from "./AppearenceSettings";

export default function SettingsPage({ workspaceId }) {
  const navigate = useNavigate();
  const [section, setSection] = useState(null);

  return (
    <div className="settings-container">
      {/* Header */}
      <div className="settings-header">
        <h1>Settings</h1>
        <button onClick={() => navigate("/dashboard")}>Back</button>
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
              className={section === "appearance" ? "active" : ""}
              onClick={() => setSection("appearance")}
            >
              Appearance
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
          {section === "profile" && <ProfileSettings />}
          {section === "workspace" && (
            <WorkspaceSettings workspaceId={workspaceId} />
          )}
          {section === "projects" && (
            <ProjectSettings workspaceId={workspaceId} />
          )}
          {section === "tasks" && <TaskSettings workspaceId={workspaceId} />}
          {section === "appearance" && <AppearanceSettings />}
          {section === "ai" && <AIAssistantSettings />}
          {section === "danger" && (
            <DangerZoneSettings workspaceId={workspaceId} />
          )}
        </main>
      </div>
    </div>
  );
}
