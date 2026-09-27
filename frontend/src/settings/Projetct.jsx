import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import KanbanBoard from "../components/kanbanBoard.jsx";

export default function Project() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  // Editing state
  const [editing, setEditing] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  // Delete modal
  const [showDelete, setShowDelete] = useState(false);

  const [teamId, setTeamId] = useState(null);

  const refreshProject = async () => {
    const res = await api.get(`/projects/${id}`);
    setProject(res.data);
    setTeamId(res.data.teamId); // ← ADD THIS
    setProjectName(res.data.name);
    setProjectDescription(res.data.description || "");
  };

  const refreshTasks = async () => {
    const res = await api.get(`/tasks/project/${id}`);
    setTasks(res.data);
  };

  useEffect(() => {
    refreshProject();
    refreshTasks();
  }, [id]);

  const saveProject = async () => {
    await api.put(`/projects/${id}`, {
      name: projectName,
      description: projectDescription,
    });

    setEditing(false);
    refreshProject();
  };

  const confirmDelete = async () => {
    await api.delete(`/projects/${id}`);
    navigate("/dashboard"); // redirect after deletion
  };

  return (
    <div style={{ padding: "20px" }}>
      {project && (
        <>
          <h1>{project.name}</h1>
          <p>Created: {new Date(project.createdAt).toLocaleDateString()}</p>

          {/* Project Controls */}
          <div style={{ marginTop: "10px", marginBottom: "20px" }}>
            <button
              onClick={() => setEditing(true)}
              style={{
                marginRight: "10px",
                color: "white",
                background: "green",
              }}
            >
              Edit Project
            </button>
            <button
              style={{ marginLeft: "10px", background: "red", color: "white" }}
              onClick={() => setShowDelete(true)}
            >
              Delete Project
            </button>
          </div>
        </>
      )}

      <h2>Kanban Board</h2>

      <KanbanBoard
        tasks={tasks}
        setTasks={setTasks}
        projectId={id}
        teamId={teamId}
      />

      {/* EDIT PROJECT MODAL */}
      {editing && (
        <div className="modal">
          <div className="modal-content">
            <h2>Edit Project</h2>

            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Project name"
            />

            <textarea
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              placeholder="Project description"
              rows="4"
            />

            <div className="modal-actions">
              <button onClick={saveProject}>Save</button>
              <button onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDelete && (
        <div className="modal danger">
          <div className="modal-content">
            <h2>Delete Project?</h2>
            <p>This action cannot be undone.</p>

            <div className="modal-actions">
              <button
                style={{ background: "red", color: "white" }}
                onClick={confirmDelete}
              >
                Yes, delete
              </button>
              <button onClick={() => setShowDelete(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
