import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function ProjectSettings() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [projectNotes, setProjectNotes] = useState("");
  const [loading, setLoading] = useState(true);

  const refreshProject = async () => {
    const res = await api.get(`/projects/${id}`);
    setProject(res.data);
    setProjectNotes(res.data.notes || "");
    setLoading(false);
  };

  const saveNotes = async () => {
    await api.put(`/projects/${id}/notes`, { notes: projectNotes });
    await refreshProject();
  };

  useEffect(() => {
    refreshProject();
  }, [id]);

  if (loading || !project) {
    return <div style={{ padding: "20px" }}>Loading project...</div>;
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Project Settings</h1>
        <p>{project.name}</p>
        <button onClick={() => navigate(`/project/${id}`)}>
          Back to Project
        </button>
      </div>
      <div className="settings-layout">
        <aside>
          <ul>
            <li className="active">Project Info</li>
            <li>User Profile</li>
            <li>Team Members</li>
            <li>Notes & Docs</li>
            <li>Appearance</li>
            <li>Dnager Zone</li>
          </ul>
        </aside>

        <main className="settings-content">
          <section>
            <h2>Project Notes</h2>
            <p>Write high-level notes about this project...</p>
            <textarea
              value={projectNotes}
              onChange={(e) => setProjectNotes(e.target.value)}
              placeholder="write notes about this project.."
              rows={8}
              style={{ width: "100%", marginTop: "8px" }}
            />

            <button style={{ marginTop: "12px" }} onClick={saveNotes}>
              Save Notes
            </button>
          </section>

          <section style={{ margintOp: "32px" }}>
            <h2>Profile Photo (coming soon)</h2>
            <p>
              this will let the logging in user upload a profile picture and
              manage their personal settings
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
