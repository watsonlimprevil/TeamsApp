import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";
import AssistantBubble from "../components/AssistantBubble";
import AssistantWindow from "../components/AssistantWindow";
import { FiSettings } from "react-icons/fi";
import ConfirmDelete from "../components/ConfirmDelete.jsx";
// ⭐ FIXED IMPORT
import OnboardingModal from "../components/OnboardingModal.jsx";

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
  const [done, setDone] = useState("");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [firstTime, setFirstTime] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const userState =
    teams.length === 0 && projects.length === 0 ? "empty" : "active";

  const [assistantOpen, setAssistantOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);

  useEffect(() => {
    api.get("/api/dashboard/stats").then((res) => setStats(res.data));
    api.get("/api/teams/my").then((res) => setTeams(res.data));
    api.get("/api/projects/my").then((res) => setProjects(res.data));
    api.get("/api/activity/my").then((res) => setActivity(res.data));
    api.get("/api/user/avatar").then((res) => setUser(res.data));
    api.get("/api/user/me").then((res) => setProfile(res.data));
  }, []);

  // ⭐ FIXED ONBOARDING CHECK — runs AFTER teams/projects load
  useEffect(() => {
    const userState =
      teams?.length === 0 && projects?.length === 0 ? "empty" : "active";

    if (userState === "empty" && !localStorage.getItem("onboardingDone")) {
      setShowOnboarding(true);
      setFirstTime(true);
    }
  }, [teams, projects]);

  const createTeam = async () => {
    if (!teamName.trim()) return;
    await api.post("/api/teams", { name: teamName });
    setTeamName("");
    const res = await api.get("/teams/my");
    setTeams(res.data);
  };

  const createProject = async () => {
    if (!projectName.trim() || !projectTeam) {
      setError("Project and the assign team for project must be provided");
      return;
    }

    await api.post("/api/projects", {
      name: projectName,
      description: projectDescription,
      teamId: Number(projectTeam),
    });

    setProjectModal(false);
    setProjectName("");
    setProjectDescription("");
    setProjectTeam("");

    const res = await api.get("/api/projects/my");
    setProjects(res.data);
  };

  async function deleteTeam(id) {
    try {
      await api.delete(`/api/teams/${id}`);
      setTeams((prev) => prev.filter((p) => p.id !== id));
      await api.get("/projects/my").then((res) => setProjects(res.data));
    } catch (error) {
      console.log("unable to delete team");
    }
  }

  return (
    <div className="dashboard-hero">
      {/* ⭐ FIXED LOCALSTORAGE KEY */}
      {showOnboarding && (
        <OnboardingModal
          onFinish={() => {
            localStorage.setItem("onboardingDone", "true");
            setShowOnboarding(false);
          }}
        />
      )}
      <div className="dashboard-header">
        <div className="dashboard-header-left">
          <h1>
            {firstTime
              ? `welcome ${profile?.name}`
              : `welcome back ${profile?.name}`}
          </h1>
          <p>Your workspace overview</p>
        </div>
        <Link to={"/settings"} className="dashboard-settings-btn">
          <FiSettings size={20} />
        </Link>
      </div>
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
          <Link to={"/settings"} className="dropdown-item">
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

      <div className="card">
        <h2>Your Projects</h2>
        <button className="accent-btn" onClick={() => setProjectModal(true)}>
          + Create Project
        </button>

        {projects.length === 0 && <p>No projects yet.</p>}
        <div className="list">
          {projects.map((p) => (
            <div>
              <Link key={p.id} to={`/project/${p.id}`} className="list-item">
                {p.name}
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Your Teams</h2>
        <div className="list">
          {teams.length === 0 && <p>No teams yet.</p>}
          {teams.map((t) => (
            <div key={t.id} className="team-row">
              <Link to={`/teams/${t.id}`} className="list-item">
                {t.name}
              </Link>

              {t.role === "owner" && (
                <button onClick={() => setDeleting(t)}>🗑️</button>
              )}
              {deleting?.id === t?.id && (
                <ConfirmDelete
                  cancel={() => setDeleting(null)}
                  confirm={() => deleteTeam(t.id)}
                  teamName={t.name}
                />
              )}
            </div>
          ))}
        </div>
      </div>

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

      {projectModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Create Project</h2>
            {error && (
              <div className="modal-error" style={{ color: "red" }}>
                {error}
              </div>
            )}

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
