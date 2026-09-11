import { useState, useEffect } from "react";
import api from "../api/axios";

export default function SettingsPanel({ projectId, teamId, onClose }) {
  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [notes, setNotes] = useState("");
  const [uploadPreview, setUploadPreview] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const projectRes = await api.get(`/projects/${projectId}`);
        setProject(projectRes.data);

        const memberRes = await api.get(`/teams/${teamId}/members`);
        setMembers(memberRes.data);

        setNotes(projectRes.data.notes || "");
      } catch (err) {
        console.error("Failed to load settings data", err);
      }
    }

    loadData();
  }, [projectId, teamId]);

  async function saveNotes() {
    await api.put(`/project/${projectId}/notes`, { notes });
  }

  async function promote(userId) {
    await api.patch(`/teams/${teamId}/members/${userId}/promote`);
  }

  async function demote(userId) {
    await api.patch(`/teams/${teamId}/members/${userId}/demote`);
  }

  function handleUpload(e) {
    const file = e.target.files[0];
    if (file) {
      setUploadPreview(URL.createObjectURL(file));
    }
  }

  if (!project) return null;

  return (
    <div className="settings-panel">
      <div className="settings-header">
        <h2>Project Settings</h2>
        <button onClick={onClose}>❌</button>
      </div>

      {/* PROJECT NOTES */}
      <div className="settings-section">
        <h3>Project Notes</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Write notes about this project..."
        />
        <button onClick={saveNotes}>Save Notes</button>
      </div>

      {/* TEAM MEMBERS */}
      <div className="settings-section">
        <h3>Team Members</h3>
        {members.map((m) => (
          <div key={m.id} className="member-row">
            <span>{m.user.name || m.user.email}</span>
            <span className="role">{m.role}</span>

            {m.role === "member" && (
              <button onClick={() => promote(m.user.id)}>Promote</button>
            )}

            {m.role === "admin" && (
              <button onClick={() => demote(m.user.id)}>Demote</button>
            )}
          </div>
        ))}
      </div>

      {/* PHOTO UPLOAD */}
      <div className="settings-section">
        <h3>Upload Photos</h3>
        <input type="file" accept="image/*" onChange={handleUpload} />

        {uploadPreview && (
          <img src={uploadPreview} alt="preview" className="upload-preview" />
        )}
      </div>
    </div>
  );
}
