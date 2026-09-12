import { useState } from "react";

export default function ProjectSettings() {
  // Default project settings
  const [defaultView, setDefaultView] = useState("kanban");
  const [defaultColor, setDefaultColor] = useState("#4f46e5");
  const [autoArchive, setAutoArchive] = useState(false);

  // Project templates
  const [templates, setTemplates] = useState([
    {
      id: 1,
      name: "Basic Template",
      statuses: ["Todo", "In Progress", "Done"],
      labels: ["Low", "Medium", "High"],
    },
  ]);

  const [newTemplateName, setNewTemplateName] = useState("");

  // Permissions
  const [permissions, setPermissions] = useState({
    create: "everyone",
    delete: "owner",
    edit: "admins",
  });

  // Sorting & filtering
  const [sortBy, setSortBy] = useState("created");
  const [showArchived, setShowArchived] = useState(false);

  // Danger zone
  const [resetting, setResetting] = useState(false);

  // Add new template
  function handleAddTemplate() {
    if (!newTemplateName.trim()) return;

    const newTemplate = {
      id: Date.now(),
      name: newTemplateName,
      statuses: ["Todo", "In Progress", "Done"],
      labels: ["Low", "Medium", "High"],
    };

    setTemplates((prev) => [...prev, newTemplate]);
    setNewTemplateName("");
  }

  // Delete archived projects (placeholder)
  async function handleDeleteArchived() {
    const confirmDelete = window.confirm(
      "Delete all archived projects? This cannot be undone.",
    );
    if (!confirmDelete) return;

    setResetting(true);
    try {
      // TODO: backend call
      console.log("Archived projects deleted");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="settings-panel">
      <h2>Project Settings</h2>

      {/* Default Project Settings */}
      <section>
        <h3>Default Project Settings</h3>

        <label>
          Default View
          <select
            value={defaultView}
            onChange={(e) => setDefaultView(e.target.value)}
          >
            <option value="kanban">Kanban</option>
            <option value="list">List</option>
            <option value="calendar">Calendar</option>
          </select>
        </label>

        <label>
          Default Project Color
          <input
            type="color"
            value={defaultColor}
            onChange={(e) => setDefaultColor(e.target.value)}
          />
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={autoArchive}
            onChange={(e) => setAutoArchive(e.target.checked)}
          />
          Auto‑archive completed projects
        </label>
      </section>

      {/* Project Templates */}
      <section>
        <h3>Project Templates</h3>

        <ul>
          {templates.map((t) => (
            <li key={t.id}>
              {t.name} — {t.statuses.length} statuses, {t.labels.length} labels
            </li>
          ))}
        </ul>

        <input
          type="text"
          placeholder="New template name"
          value={newTemplateName}
          onChange={(e) => setNewTemplateName(e.target.value)}
        />
        <button onClick={handleAddTemplate}>Add Template</button>
      </section>

      {/* Permissions */}
      <section>
        <h3>Permissions</h3>

        <label>
          Who can create projects?
          <select
            value={permissions.create}
            onChange={(e) =>
              setPermissions((prev) => ({ ...prev, create: e.target.value }))
            }
          >
            <option value="everyone">Everyone</option>
            <option value="admins">Admins</option>
            <option value="owner">Owner only</option>
          </select>
        </label>

        <label>
          Who can delete projects?
          <select
            value={permissions.delete}
            onChange={(e) =>
              setPermissions((prev) => ({ ...prev, delete: e.target.value }))
            }
          >
            <option value="owner">Owner only</option>
            <option value="admins">Admins</option>
          </select>
        </label>

        <label>
          Who can edit project settings?
          <select
            value={permissions.edit}
            onChange={(e) =>
              setPermissions((prev) => ({ ...prev, edit: e.target.value }))
            }
          >
            <option value="admins">Admins</option>
            <option value="owner">Owner only</option>
          </select>
        </label>
      </section>

      {/* Sorting & Filtering */}
      <section>
        <h3>Sorting & Filtering</h3>

        <label>
          Sort Projects By
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="created">Created Date</option>
            <option value="updated">Last Updated</option>
            <option value="name">Name</option>
            <option value="priority">Priority</option>
          </select>
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          Show archived projects
        </label>
      </section>

      {/* Danger Zone */}
      <section className="danger-zone">
        <h3>Danger Zone</h3>

        <button
          onClick={handleDeleteArchived}
          className="danger"
          disabled={resetting}
        >
          {resetting ? "Deleting..." : "Delete All Archived Projects"}
        </button>
      </section>
    </div>
  );
}
