import { useState, useEffect } from "react";
import api from "../../api/axios"; // adjust path if needed

export default function TaskSettings({ workspaceId }) {
  const [defaultView, setDefaultView] = useState("list");
  const [sortBy, setSortBy] = useState("priority");

  const [priorityColors, setPriorityColors] = useState({
    low: "#4ade80",
    medium: "#facc15",
    high: "#f97316",
    critical: "#ef4444",
  });

  const [autoMoveCompleted, setAutoMoveCompleted] = useState(false);
  const [autoAssignCreator, setAutoAssignCreator] = useState(true);
  const [autoDueDate, setAutoDueDate] = useState(0);

  const [notifications, setNotifications] = useState({
    assigned: true,
    updated: false,
    completed: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingCompleted, setDeletingCompleted] = useState(false);

  // Load settings from backend
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await api.get(`/api/tasks/settings/${workspaceId}`);
        const data = res.data;

        setDefaultView(data.defaultView);
        setSortBy(data.sortBy);

        setPriorityColors(data.priorityColors);
        setAutoMoveCompleted(data.autoMoveCompleted);
        setAutoAssignCreator(data.autoAssignCreator);
        setAutoDueDate(data.autoDueDate);

        setNotifications(data.notifications);
      } catch (err) {
        console.error("Failed to load task settings:", err);
        alert("Failed to load task settings.");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [workspaceId]);

  // Save settings to backend
  async function handleSave() {
    setSaving(true);
    try {
      await api.put(`/api/tasks/settings/${workspaceId}`, {
        defaultView,
        sortBy,
        priorityColors,
        autoMoveCompleted,
        autoAssignCreator,
        autoDueDate,
        notifications,
      });

      alert("Task settings saved successfully.");
    } catch (err) {
      console.error("Failed to save task settings:", err);
      alert("Failed to save task settings.");
    } finally {
      setSaving(false);
    }
  }

  // Reset priority colors
  function resetPriorityColors() {
    setPriorityColors({
      low: "#4ade80",
      medium: "#facc15",
      high: "#f97316",
      critical: "#ef4444",
    });
  }

  // Delete completed tasks (real backend call)
  async function handleDeleteCompleted() {
    const confirmDelete = window.confirm(
      "Delete ALL completed tasks? This cannot be undone.",
    );
    if (!confirmDelete) return;

    setDeletingCompleted(true);

    try {
      await api.delete(`/api/tasks/completed/${workspaceId}`);
      alert("All completed tasks deleted.");
    } catch (err) {
      console.error("Failed to delete completed tasks:", err);
      alert("Failed to delete completed tasks.");
    } finally {
      setDeletingCompleted(false);
    }
  }

  if (loading) return <p>Loading task settings...</p>;

  return (
    <div className="settings-panel">
      <h2>Tasks Settings</h2>

      {/* Default Task View */}
      <section>
        <h3>Default Task View</h3>
        <select
          value={defaultView}
          onChange={(e) => setDefaultView(e.target.value)}
        >
          <option value="list">List</option>
          <option value="board">Board</option>
          <option value="table">Table</option>
        </select>
      </section>

      {/* Sorting */}
      <section>
        <h3>Default Sorting</h3>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="priority">Priority</option>
          <option value="due">Due Date</option>
          <option value="created">Created Date</option>
          <option value="updated">Last Updated</option>
        </select>
      </section>

      {/* Priority Colors */}
      <section>
        <h3>Priority Colors</h3>

        {Object.keys(priorityColors).map((key) => (
          <label key={key}>
            {key}
            <input
              type="color"
              value={priorityColors[key]}
              onChange={(e) =>
                setPriorityColors((prev) => ({
                  ...prev,
                  [key]: e.target.value,
                }))
              }
            />
          </label>
        ))}

        <button onClick={resetPriorityColors}>Reset Colors</button>
      </section>

      {/* Task Behavior */}
      <section>
        <h3>Task Behavior</h3>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={autoMoveCompleted}
            onChange={(e) => setAutoMoveCompleted(e.target.checked)}
          />
          Auto-move completed tasks
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={autoAssignCreator}
            onChange={(e) => setAutoAssignCreator(e.target.checked)}
          />
          Auto-assign tasks to creator
        </label>

        <label>
          Auto-set due date (days)
          <input
            type="number"
            min="0"
            value={autoDueDate}
            onChange={(e) => setAutoDueDate(Number(e.target.value))}
          />
        </label>
      </section>

      {/* Notifications */}
      <section>
        <h3>Notifications</h3>

        {Object.keys(notifications).map((key) => (
          <label className="checkbox" key={key}>
            <input
              type="checkbox"
              checked={notifications[key]}
              onChange={(e) =>
                setNotifications((prev) => ({
                  ...prev,
                  [key]: e.target.checked,
                }))
              }
            />
            When a task is {key}
          </label>
        ))}
      </section>

      {/* Danger Zone */}
      <section className="danger-zone">
        <h3>Danger Zone</h3>

        <button
          className="danger"
          onClick={handleDeleteCompleted}
          disabled={deletingCompleted}
        >
          {deletingCompleted ? "Deleting..." : "Delete All Completed Tasks"}
        </button>

        <button onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </section>
    </div>
  );
}
