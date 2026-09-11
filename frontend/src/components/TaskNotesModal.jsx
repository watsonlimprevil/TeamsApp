import { useState } from "react";
import api from "../api/axios";

export default function TaskNotesModal({ task, teamId, projectId, onClose }) {
  const [notes, setNotes] = useState(task.notes || "");

  async function handleSave() {
    try {
      await api.put(
        `/teams/${teamId}/projects/${projectId}/tasks/${task.id}/notes`,
        { notes },
      );
      onClose();
    } catch (err) {
      console.error("Failed to save task notes", err);
    }
  }

  return (
    <div className="task-notes-modal">
      <div className="modal-content">
        <h3>{task.title}</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="write notes for this task..."
        />
        <div className="modal-actions">
          <button onClick={handleSave}>Save</button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
