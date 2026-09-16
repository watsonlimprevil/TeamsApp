import { useState } from "react";
import WorkspaceSettings from "./WorskspaceSettings.jsx";
import ProjectSettings from "./ProjectSettings.jsx";
import TaskSettings from "./TaskSettings.jsx";
import AppearanceSettings from "./AppearenceSettings.jsx";
import AIAssistantSettings from "./AIAssistantSettings.jsx";
import DangerZoneSettings from "./DangerZoneSettings.jsx";
import ProfileSettings from "./ProfileSettings.jsx";
import { useNavigate } from "react-router-dom";

export default function SettingsPage({ workspaceId }) {
  const [section, setSection] = useState(null);

  return (
    <main className="settings-page">
      <SettingsTabs section={section} setSection={setSection} />

      <div className="settings-body">
        <SettingsContent section={section} workspaceId={workspaceId} />
      </div>
    </main>
  );
}

/* ---------------------- PANEL WRAPPER ---------------------- */

function SettingsPanel({ children }) {
  return <div className="settings-panel">{children}</div>;
}

/* ---------------------- TABS ---------------------- */

function SettingsTabs({ section, setSection }) {
  const tabs = [
    { key: "profile", label: "Profile" },
    { key: "workspace", label: "Workspace" },
    { key: "projects", label: "Projects" },
    { key: "tasks", label: "Tasks" },
    { key: "appearance", label: "Appearance" },
    { key: "ai", label: "AI Assistant" },
    { key: "danger", label: "Danger Zone" },
  ];
  const navigate = useNavigate();

  return (
    <div className="settings-tabs">
      <button
        style={{
          background: "#4f46e5",
          color: "white",
          padding: "10px",
          cursor: "pointer",
        }}
        onClick={() => navigate("/dashboard")}
      >
        Back
      </button>
      {tabs.map((t) => (
        <button
          key={t.key}
          className={section === t.key ? "active" : ""}
          onClick={() => setSection(t.key)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------------- CONTENT SWITCHER ---------------------- */

function SettingsContent({ section, workspaceId }) {
  switch (section) {
    case "profile":
      return (
        <SettingsPanel>
          <ProfileSettings />
        </SettingsPanel>
      );

    case "workspace":
      return (
        <SettingsPanel>
          <WorkspaceSettings workspaceId={workspaceId} />
        </SettingsPanel>
      );

    case "projects":
      return (
        <SettingsPanel>
          <ProjectSettings workspaceId={workspaceId} />
        </SettingsPanel>
      );

    case "tasks":
      return (
        <SettingsPanel>
          <TaskSettings workspaceId={workspaceId} />
        </SettingsPanel>
      );

    case "appearance":
      return (
        <SettingsPanel>
          <AppearanceSettings />
        </SettingsPanel>
      );

    case "ai":
      return (
        <SettingsPanel>
          <AIAssistantSettings />
        </SettingsPanel>
      );

    case "danger":
      return (
        <SettingsPanel>
          <DangerZoneSettings workspaceId={workspaceId} />
        </SettingsPanel>
      );

    default:
      return null;
  }
}
