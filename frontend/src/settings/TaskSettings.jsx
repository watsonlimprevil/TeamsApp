import { useState } from "react";

export default function TaskSettings() {
  const [defaultView, setDefaultView] = useState("list");
  const [sortBy, setSortBy] = useState("priority");

  const [priorityColors, setPriorityColors] = useState({
    low: "#4ade80",
    medium: "#facc15",
    high: "#f97316",
    critical: "#ef4444",
  });

  const [autoMoveCompleted, setAutoMoveCompleted] = useState(false);
  const [autoAssingCreator, setAutoAssignCreator] = useState(true);
  const [autoDueDate, setAutoDueDate] = useState(0);

  const [notifications, setNotifications] = useState({
    assigned: true,
    updated: false,
    completed: false,
  });

  const [deletingCompleted, setDeletingCompleted] = useState(false);

  function resetPriorityColors() {
    setPriorityColors({
      low: "#4ade80",
      medium: "#facc15",
      high: "#f97316",
      critical: "#ef4444",
    });
  }

  async function handleDeleteCompleted() {
    const confirmDelete = window.confirm(
      "Delete All completed tasks? this cannot be undone",
    );

    if (!confirmDelete) return;
    setDeletingCompleted(true);

    try {
      console.log("completed tasks deleted");
    } finally {
      setDeletingCompleted(false);
    }
  }

  return (
    <div className="settings-panel">
      <h2>Tasks Settings</h2>

      <section>
        <h3>Default Task View</h3>
        <select
          value={defaultView}
          onChange={(e) => setDefaultView(e.target.value)}
        >
          <option value={"list"}>List</option>
          <option value={"board"}>Board</option>
          <option value={"table"}>Table</option>
        </select>
      </section>

      <section>
        <h3>Default Sorting</h3>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value={"priority"}>Priority</option>
          <option value={"due"}>Due Date</option>
          <option value={"created"}>Created Date</option>
          <option value={"updated"}>Last Updated</option>
        </select>
      </section>

      <section>
        <h3>Priority Colors</h3>
        <label>
          low
          <input
            type="color"
            value={priorityColors.low}
            onChange={(e) =>
              setPriorityColors((prev) => ({
                ...prev,
                low: e.target.value,
              }))
            }
          />
        </label>

        <label>
          Medium
          <input
            type="color"
            value={priorityColors.medium}
            onChange={(e) =>
              setPriorityColors((prev) => ({
                ...prev,
                medium: e.target.value,
              }))
            }
          />
        </label>

        <label>
          High
          <input
            type="color"
            value={priorityColors.high}
            onChange={(e) =>
              setPriorityColors((prev) => ({
                ...prev,
                high: e.target.value,
              }))
            }
          />
        </label>

        <label>
          Critical
          <input
            type="color"
            value={priorityColors.critical}
            onChange={(e) =>
              setPriorityColors((prev) => ({
                ...prev,
                critical: e.target.value,
              }))
            }
          />
        </label>
        <button onClick={resetPriorityColors}>Reset Colors</button>
      </section>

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
            checked={autoAssingCreator}
            onChange={(e) => setAutoAssignCreator(e.target.checked)}
          />
          Auto-assing tasks to creator
        </label>
        <label>
          Auto-set due date (days)
          <input
            type="number"
            min={"0"}
            value={autoDueDate}
            onChange={(e) => setAutoDueDate(Number(e.target.value))}
          />
        </label>
      </section>

      <section>
        <h3>Notifications</h3>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={notifications.assigned}
            onChange={(e) =>
              setNotifications((prev) => ({
                ...prev,
                assigned: e.target.checked,
              }))
            }
          />
          When a task is assigned to you
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={notifications.updated}
            onChange={(e) =>
              setNotifications((prev) => ({
                ...prev,
                updated: e.target.checked,
              }))
            }
          />
          When a task is updated
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={notifications.completed}
            onChange={(e) =>
              setNotifications((prev) => ({
                ...prev,
                completed: e.target.checked,
              }))
            }
          />
          when a task is completed
        </label>
      </section>

      <section className="danger-zone">
        <h3>Danger Zone</h3>
        <button
          className="danger"
          onClick={handleDeleteCompleted}
          disabled={deletingCompleted}
        >
          {deletingCompleted ? "Deleting..." : "Delete all completed Tasks"}
        </button>
      </section>
    </div>
  );
}
