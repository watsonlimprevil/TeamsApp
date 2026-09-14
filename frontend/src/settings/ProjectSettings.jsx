import { useState, useEffect } from "react";
import api from "../../api/axios"; // adjust path if needed

export default function ProjectSettings({ workspaceId }) {
  const [defaultView, setDefaultView] = useState("kanban");
  const [defaultColor, setDefaultColor] = useState("#4f46e5");
  const [autoArchive, setAutoArchive] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [newTemplateName, setNewTemplateName] = useState("");

  const [permissions, setPermissions] = useState({
    create: "everyone",
    delete: "owner",
    edit: "admins",
  });

  const [sortBy, setSortBy] = useState("created");
  const [showArchived, setShowArchived] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Load project settings from backend
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await api.get(`/api/projects/settings/${workspaceId}`);
        const data = res.data;

        setDefaultView(data.defaultView);
        setDefaultColor(data.defaultColor);
        setAutoArchive(data.autoArchive);

        setTemplates(data.templates || []);

        setPermissions(data.permissions);
        setSortBy(data.sortBy);
        setShowArchived(data.showArchived);
      } catch (err) {
        console.error("Failed to load project settings:", err);
        alert("Failed to load project settings.");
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
      await api.put(`/api/projects/settings/${workspaceId}`, {
        defaultView,
        defaultColor,
        autoArchive,
        templates,
        permissions,
        sortBy,
        showArchived,
      });

      alert("Project settings saved successfully.");
    } catch (err) {
      console.error("Failed to save project settings:", err);
      alert("Failed to save project settings.");
    } finally {
      setSaving(false);
    }
  }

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

  // Delete archived projects (real backend call)
  async function handleDeleteArchived() {
    const confirmDelete = window.confirm(
      "Delete all archived projects? This cannot be undone.",
    );
    if (!confirmDelete) return;

    setResetting(true);
    try {
      await api.delete(`/api/projects/archived/${workspaceId}`);
      alert("All archived projects deleted.");
    } catch (err) {
      console.error("Failed to delete archived projects:", err);
      alert("Failed to delete archived projects.");
    } finally {
      setResetting(false);
    }
  }

  if (loading) return <p>Loading project settings...</p>;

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

        <button onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </section>
    </div>
  );
}
