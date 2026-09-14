import { useState } from "react";
import api from "../api/axios.js";

export default function DangerZoneSettings({ workspaceId }) {
  const [loading, setLoading] = useState(false);

  async function handleDangerAction(actionName, callback) {
    const confirmAction = window.confirm(
      `Are you sure you want to ${actionName}? this cannot be undone`,
    );
    if (!confirmAction) return;

    setLoading(true);

    try {
      await callback();
      alert(`${actionName} completed successfulyy`);
    } catch (err) {
      console.error(`Failed to ${actionName}`, err);
      alert(`Failed to ${actionName}. check console for error`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="settings-panel danger-zone">
      <h2>Danger Zone</h2>
      <p style={{ color: "red", fontWeight: "bold" }}>
        These actions are permanent. Procedd carefully
      </p>
      <section>
        <h3>Delete Account</h3>
        <button
          className="danger"
          disabled={loading}
          onClick={() =>
            handleDangerAction("delete your account", async () => {
              await api.delete("/api/user/account");
              window.location.href = "/goodbye";
            })
          }
        >
          Delete Acccount
        </button>

        <section>
          <h3>Reset Workspace</h3>
          <button
            className="danger"
            disabled={loading}
            onClick={() =>
              handleDangerAction("reset the workspace", async () => {
                await api.delete(`/workspace/${workspaceId}/reset`);
              })
            }
          >
            Reset workspace
          </button>
        </section>

        <section>
          <h3>Delete All Projects</h3>
          <button
            className="danger"
            disabled={loading}
            onClick={() =>
              handleDangerAction("delete all projects", async () => {
                await api.delete(`/workspace/projects/all/${workspaceId}`);
              })
            }
          >
            Delete All Projects
          </button>

          <section>
            <h3>Delete all Tasks</h3>
            <button
              className="danger"
              disabled={loading}
              onClick={() =>
                handleDangerAction("delete all tasks", async (req, res) => {
                  await api.delete(`/workspace/tasks/all/${workspaceId}`);
                })
              }
            >
              Delete All Tasks
            </button>
          </section>
        </section>
      </section>
    </div>
  );
}
