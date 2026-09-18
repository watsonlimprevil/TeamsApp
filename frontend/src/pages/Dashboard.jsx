import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";
import AssistantBubble from "../components/AssistantBubble";
import AssistantWindow from "../components/AssistantWindow";
export default function Dashboard() {
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activity, setActivity] = useState([]);
  const [teamName, setTeamName] = useState("");
  const [projectModal, setProjectModal] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectTeam, setProjectTeam] = useState("");
  const [stats, setStats] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const userState =
    teams.length === 0 && projects.length === 0 ? "empty" : "active";
  const [assistantOpen, setAssistantOpen] = useState(false);

  const [openMenu, setOpenMenu] = useState(false);
  useEffect(() => {
    api.get("/dashboard/stats").then((res) => setStats(res.data));
    api.get("/teams/my").then((res) => setTeams(res.data));
    api.get("/projects/my").then((res) => setProjects(res.data));
    api.get("/activity/my").then((res) => setActivity(res.data));
    api.get("/api/user/avatar").then((res) => setUser(res.data));
    api.get("/api/user/me").then((res) => setProfile(res.data));
  }, []);

  const createTeam = async () => {
    if (!teamName.trim()) return;
    await api.post("/teams", { name: teamName });
    setTeamName("");
    const res = await api.get("/teams/my");
    setTeams(res.data);
  };

  const createProject = async () => {
    if (!projectName.trim()) return;

    await api.post("/projects", {
      name: projectName,
      description: projectDescription,
      teamId: Number(projectTeam),
    });

    setProjectModal(false);
    setProjectName("");
    setProjectDescription("");
    setProjectTeam("");

    const res = await api.get("/projects/my");
    setProjects(res.data);
  };

  async function deleteTeam(id) {
    try {
      await api.delete(`/teams/${id}`);
      setTeams((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.log("unable to delete team");
    }
  }

  return (
    <div className="dashboard-hero">
      <h1>Welcome back {profile?.name} !</h1>
      <p>Your workspace overview</p>

      <div className="user-avatar" onClick={() => setOpenMenu(!openMenu)}>
        {user && (
          <img
            src={user.avatarUrl || "/default-avatar.png"}
            alt="User Avatar"
            className="avatar-small"
          />
        )}
      </div>
      {openMenu && (
        <div className="user-dropdown">
          <Link to={"/profile"} className="dropdown-item">
            Profile
          </Link>
          <button
            className="dropdown-iem"
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
          >
            Logout
          </button>
        </div>
      )}

      {/* QUICK STATS */}
      {stats && (
        <div className="card">
          <h2>Quick Stats</h2>
          <div className="stats-grid">
            <div className="stat-box">Teams: {stats.team}</div>
            <div className="stat-box">Projects: {stats.projects}</div>
            <div className="stat-box">Tasks: {stats.tasks}</div>
            <div className="stat-box">Completed: {stats.tasksCompleted}</div>
          </div>
        </div>
      )}

      {/* CREATE TEAM */}
      <div className="card">
        <h2>Create Team</h2>
        <div className="form-row">
          <input
            type="text"
            placeholder="Team Name"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
          />
          <button onClick={createTeam}>Create</button>
        </div>
      </div>

      {/* CREATE PROJECT BUTTON */}
      <div className="card">
        <h2>Your Projects</h2>
        <button className="accent-btn" onClick={() => setProjectModal(true)}>
          + Create Project
        </button>

        {projects.length === 0 && <p>No projects yet.</p>}
        <div className="list">
          {projects.map((p) => (
            <Link key={p.id} to={`/project/${p.id}`} className="list-item">
              {p.name}
            </Link>
          ))}
        </div>
      </div>

      {/* TEAMS */}
      <div className="card">
        <h2>Your Teams</h2>
        <div className="list">
          {teams.length === 0 && <p>No teams yet.</p>}
          {teams.map((t) => (
            <div key={t.id} className="team-row">
              <Link to={`/team/${t.id}`} className="list-item">
                {t.name}
              </Link>

              {t.role === "owner" && (
                <button onClick={() => deleteTeam(t.id)}>🗑️</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ACTIVITY FEED */}
      <div className="card">
        <h2>Recent Activity</h2>
        {activity.length === 0 && <p>No recent activity.</p>}
        <div className="activity-list">
          {activity.map((a) => (
            <div key={a.id} className="activity-item">
              {a.message}
            </div>
          ))}
        </div>
      </div>

      {/* CREATE PROJECT MODAL */}
      {projectModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Create Project</h2>

            <input
              type="text"
              placeholder="Project Name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />

            <textarea
              placeholder="Project Description"
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
            />

            <select
              value={projectTeam}
              onChange={(e) => setProjectTeam(e.target.value)}
            >
              <option value="">Select Team</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <div className="modal-actions">
              <button className="accent-btn" onClick={createProject}>
                Create
              </button>
              <button onClick={() => setProjectModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {assistantOpen ? (
        <AssistantWindow
          userState={userState}
          onClose={() => setAssistantOpen(false)}
        />
      ) : (
        <AssistantBubble onOpen={() => setAssistantOpen(true)} />
      )}
    </div>
  );
}
