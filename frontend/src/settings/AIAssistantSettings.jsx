import { useState, useEffect } from "react";

export default function AIAssistantSettings() {
  // Enable / disable assistant
  const [enabled, setEnabled] = useState(true);

  // Assistant mode
  const [mode, setMode] = useState("general");

  // Permissions
  const [permissions, setPermissions] = useState({
    tasks: true,
    projects: true,
    notes: false,
  });

  // Load saved settings
  useEffect(() => {
    const savedEnabled = localStorage.getItem("ai_enabled");
    const savedMode = localStorage.getItem("ai_mode");
    const savedPermissions = localStorage.getItem("ai_permissions");

    if (savedEnabled !== null) setEnabled(savedEnabled === "true");
    if (savedMode) setMode(savedMode);
    if (savedPermissions) setPermissions(JSON.parse(savedPermissions));
  }, []);

  // Save settings
  function saveSettings() {
    localStorage.setItem("ai_enabled", enabled);
    localStorage.setItem("ai_mode", mode);
    localStorage.setItem("ai_permissions", JSON.stringify(permissions));

    console.log("AI assistant settings saved");
  }

  // Clear AI history
  function clearHistory() {
    const confirmClear = window.confirm(
      "Clear all AI assistant history? This cannot be undone.",
    );
    if (!confirmClear) return;

    // TODO: backend call
    console.log("AI history cleared");
  }

  return (
    <div className="settings-panel">
      <h2>AI Assistant Settings</h2>

      {/* Enable / Disable */}
      <section>
        <h3>Assistant Status</h3>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          Enable AI Assistant
        </label>
      </section>

      {/* Assistant Mode */}
      <section>
        <h3>Assistant Mode</h3>
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="general">General Assistant</option>
          <option value="tasks">Task Helper</option>
          <option value="projects">Project Planner</option>
          <option value="notes">Note Summarizer</option>
        </select>
      </section>

      {/* Permissions */}
      <section>
        <h3>Permissions</h3>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={permissions.tasks}
            onChange={(e) =>
              setPermissions((prev) => ({
                ...prev,
                tasks: e.target.checked,
              }))
            }
          />
          Access Tasks
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={permissions.projects}
            onChange={(e) =>
              setPermissions((prev) => ({
                ...prev,
                projects: e.target.checked,
              }))
            }
          />
          Access Projects
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={permissions.notes}
            onChange={(e) =>
              setPermissions((prev) => ({
                ...prev,
                notes: e.target.checked,
              }))
            }
          />
          Access Notes
        </label>
      </section>

      {/* Clear History */}
      <section className="danger-zone">
        <h3>Danger Zone</h3>
        <button className="danger" onClick={clearHistory}>
          Clear AI History
        </button>
      </section>

      {/* Save Button */}
      <button onClick={saveSettings}>Save AI Settings</button>
    </div>
  );
}
