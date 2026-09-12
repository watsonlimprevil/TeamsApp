import { useState } from "react";

export default function DangerZoneSettings() {
  const [loading, setLoading] = useState(false);

  // Generic handler for dangerous actions
  async function handleDangerAction(actionName, callback) {
    const confirmAction = window.confirm(
      `Are you sure you want to ${actionName}? This cannot be undone.`,
    );
    if (!confirmAction) return;

    setLoading(true);
    try {
      await callback();
    } catch (err) {
      console.error(`Failed to ${actionName}:`, err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="settings-panel danger-zone">
      <h2>Danger Zone</h2>
      <p style={{ color: "red", fontWeight: "bold" }}>
        These actions are permanent. Proceed carefully.
      </p>

      {/* Delete Account */}
      <section>
        <h3>Delete Account</h3>
        <button
          className="danger"
          disabled={loading}
          onClick={() =>
            handleDangerAction("delete your account", async () => {
              // TODO: backend call
              console.log("Account deleted");
              window.location.href = "/goodbye";
            })
          }
        >
          Delete Account
        </button>
      </section>

      {/* Reset Workspace */}
      <section>
        <h3>Reset Workspace</h3>
        <button
          className="danger"
          disabled={loading}
          onClick={() =>
            handleDangerAction("reset the workspace", async () => {
              // TODO: backend call
              console.log("Workspace reset");
            })
          }
        >
          Reset Workspace
        </button>
      </section>

      {/* Reset Projects */}
      <section>
        <h3>Delete All Projects</h3>
        <button
          className="danger"
          disabled={loading}
          onClick={() =>
            handleDangerAction("delete all projects", async () => {
              // TODO: backend call
              console.log("All projects deleted");
            })
          }
        >
          Delete All Projects
        </button>
      </section>

      {/* Reset Tasks */}
      <section>
        <h3>Delete All Tasks</h3>
        <button
          className="danger"
          disabled={loading}
          onClick={() =>
            handleDangerAction("delete all tasks", async () => {
              // TODO: backend call
              console.log("All tasks deleted");
            })
          }
        >
          Delete All Tasks
        </button>
      </section>

      {/* Reset Notes */}
      <section>
        <h3>Delete All Notes</h3>
        <button
          className="danger"
          disabled={loading}
          onClick={() =>
            handleDangerAction("delete all notes", async () => {
              // TODO: backend call
              console.log("All notes deleted");
            })
          }
        >
          Delete All Notes
        </button>
      </section>
    </div>
  );
}
