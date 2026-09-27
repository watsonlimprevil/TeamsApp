import { useState } from "react";
import api from "../api/axios.js";

export default function TaskModal({ task, onClose, refreshTasks }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [dueDate, setDueDate] = useState(
    task.dueDate ? task.dueDate.split("T")[0] : "",
  );
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);

    try {
      await api.put(`/tasks/${task.id}/update`, {
        title,
        description,
        dueDate: dueDate || null,
      });

      refreshTasks();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Failed to save task");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="edit-task-modal">
      <div className="modal-overlay" onClick={onClose}>
        <div className="task-modal" onClick={(e) => e.stopPropagation()}>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>

          <h2>Edit Task</h2>

          <label>
            Title
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <label>
            Due Date
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>

          <button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Task"}
          </button>
        </div>
      </div>
    </div>
  );
}
