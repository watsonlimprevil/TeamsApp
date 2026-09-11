import { useState } from "react";
import api from "../api/axios";

export default function TaskNotesModal({
  task,
  onClose,
  refreshTasks,
  teamId,
}) {
  const [notes, setNotes] = useState(task.notes || "");

  async function handleSave() {
    try {
      await api.put(
        `/teams/${teamId}/projects/${task.projectId}/tasks/${task.id}/notes`,
        { notes },
      );

      await refreshTasks(); // refresh UI so icon updates
      onClose();
    } catch (err) {
      console.error("Failed to save task notes", err);
    }
  }

  return (
    <div className="task-notes-modal">
      <div className="modal-content">
        <h3>Notes for: {task.title}</h3>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Write notes for this task..."
        />

        <div className="modal-actions">
          <button onClick={handleSave}>Save</button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
