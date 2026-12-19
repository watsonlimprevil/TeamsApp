import { useEffect, useRef, useState } from "react";
import api from "../api/axios";
import { Link, useParams, useNavigate } from "react-router-dom";

export default function Team() {
  const { teamId } = useParams();
  const nav = useNavigate();

  const [team, setTeam] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [error, setError] = useState("");

  const background = team?.backgroundUrl || "/team-default-bg.jpg";
  const fileInputRef = useRef(null);

  const triggerUpload = () => fileInputRef.current?.click();

  const canManage = true;

  // ---------------- FETCHERS ----------------
  const fetchTeam = async () => {
    const res = await api.get(`/api/teams/${teamId}`);
    setTeam(res.data);
  };

  const fetchMembers = async () => {
    const res = await api.get(`/api/teams/${teamId}/members`);
    setMembers(res.data);
  };

  const fetchProjects = async () => {
    const res = await api.get(`/api/projects/team/${teamId}`);
    setProjects(res.data);
  };

  useEffect(() => {
    fetchTeam();
    fetchMembers();
    fetchProjects();
  }, [teamId]);

  // ---------------- BACKGROUND UPLOAD ----------------
  const handleBackgroundUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("background", file);

    try {
      const res = await api.post(`/api/teams/${teamId}/background`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setTeam((prev) => ({
        ...prev,
        backgroundUrl: res.data.backgroundUrl,
      }));
    } catch {
      setError("Error updating background");
    }
  };

  // ---------------- PROJECT CREATION ----------------
  const createProject = async () => {
    if (!projectName.trim()) return;

    await api.post("/api/projects", {
      name: projectName,
      teamId: Number(teamId),
    });

    setProjectName("");
    fetchProjects();
  };

  // ---------------- MEMBER MANAGEMENT ----------------
  const addMember = async () => {
    if (!memberEmail.trim()) return;

    try {
      await api.post(`/api/teams/${teamId}/members`, { email: memberEmail });
      setMemberEmail("");
      fetchMembers();
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Error adding member");
    }
  };

  const removeMember = async (membershipId) => {
    try {
      await api.delete(`/api/teams/${teamId}/members/${membershipId}`);
      fetchMembers();
    } catch {
      setError("Error removing member");
    }
  };
  const promoteMember = async (userId) => {
    await api.patch(`/api/teams/${id}/members/${userId}/promote`);
    refreshMembers();
  };

  const demoteMember = async (userId) => {
    await api.patch(`/api/teams/${id}/members/${userId}/demote`);
    refreshMembers();
  };

  const updateRole = async (membershipId, role) => {
    try {
      await api.put(`/teams/${teamId}/members/${membershipId}`, { role });
      fetchMembers();
    } catch {
      setError("Error updating role");
    }
  };

  const updateMemberTitle = async (membershipId, title) => {
    try {
      await api.put(`/teams/${teamId}/members/${membershipId}/title`, {
        title,
      });
      fetchMembers();
    } catch {
      setError("Error updating title");
    }
  };

  if (!team) return <div>Loading team...</div>;

  async function deleteTeam() {
    try {
      const res = await api.delete(`/api/teams/${teamId}`);
      if (res.message === "Team deleted") alert("Team succesfully deleted");
      nav("/dashboard");
    } catch (err) {
      console.log("error deleting team");
    }
  }

  // ---------------- HIERARCHY ----------------
  const owner = members.find((m) => m.role === "owner");
  const admins = members.filter((m) => m.role === "admin");
  const normalMembers = members.filter((m) => m.role === "member");

  const memberCount = members.length;

  return (
    <div className="page team-page">
      {/* COVER */}
      <div
        className="team-cover"
        onClick={canManage ? triggerUpload : undefined}
        style={{
          backgroundImage: `url(${background})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "220px",
          borderRadius: "12px",
          position: "relative",
          cursor: canManage ? "pointer" : "default",
        }}
      >
        <div className="team-cover-overlay">Click to change background</div>
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "20px",
            color: "white",
            fontSize: "28px",
            fontWeight: "600",
            textShadow: "0px 2px 6px rgba(0,0,0,0.4)",
          }}
        >
          {team.name}
        </div>
      </div>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleBackgroundUpload}
      />

      {/* HEADER */}
      <div className="team-header">
        <div>
          <p>Created: {new Date(team.createdAt).toLocaleDateString()}</p>
          <p>Members: {memberCount}</p>
        </div>

        <button className="accent-btn" onClick={() => nav(`/teams/${teamId}`)}>
          Back
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {/* ---------------- HIERARCHY ---------------- */}
      <div className="card">
        <h2>Team Hierarchy</h2>

        {/* OWNER */}
        <h3>Owner</h3>
        {owner ? (
          <div className="member-row">
            <span>{owner.user.name}</span>
            <span className="role-tag role-owner">owner</span>
          </div>
        ) : (
          <p>No owner assigned.</p>
        )}

        {/* ADMINS */}
        <h3>Admins</h3>
        {admins.map((m) => (
          <div key={m.id} className="member-row">
            <span>{m.user.name}</span>
            <span className="role-tag role-admin">admin</span>

            {canManage && (
              <select
                className="small-select"
                value={m.role}
                onChange={(e) => updateRole(m.id, e.target.value)}
              >
                <option value="admin">Admin</option>
                <option value="member">Member</option>
                <option value="owner">Owner</option>
              </select>
            )}
          </div>
        ))}

        {/* MEMBERS */}
        <h3>Members</h3>
        {normalMembers.map((m) => (
          <div key={m.id} className="member-row">
            <div>
              <span>{m.user.name}</span>
              {m.title && <span className="member-title"> — {m.title}</span>}
            </div>

            {canManage && (
              <div
                style={{ display: "flex", gap: "10px", alignItems: "center" }}
              >
                {/* ROLE DROPDOWN */}
                <select
                  className="small-select"
                  value={m.role}
                  onChange={(e) => updateRole(m.id, e.target.value)}
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                </select>

                {/* TITLE INPUT */}
                <input
                  type="text"
                  placeholder="Title"
                  value={m.title || ""}
                  onChange={(e) => updateMemberTitle(m.id, e.target.value)}
                  className="title-input"
                />

                {/* DELETE BUTTON */}
                <button
                  className="small-btn danger"
                  onClick={() => removeMember(m.id)}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ---------------- ADD MEMBER ---------------- */}
      <div className="card">
        <h2>Add Member</h2>
        <div className="add-member">
          <input
            type="email"
            placeholder="Member email"
            value={memberEmail}
            onChange={(e) => setMemberEmail(e.target.value)}
          />
          <button className="accent-btn" onClick={addMember}>
            Add Member
          </button>
        </div>
      </div>

      {/* ---------------- PROJECTS ---------------- */}
      <div className="card">
        <h2>Team Projects</h2>

        <div className="project-form">
          <input
            type="text"
            placeholder="Project name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="project-input"
          />
          <button onClick={createProject} className="project-btn">
            Create Project
          </button>
        </div>

        <div className="projects-list">
          {projects.map((p) => (
            <Link key={p.id} to={`/project/${p.id}`} className="project-item">
              <div>{p.name}</div>
            </Link>
          ))}
        </div>
      </div>
      <div className="delete-team-button">
        <button
          onClick={deleteTeam}
          style={{
            background: "#d9534f",
            color: "white",
            padding: "8px 14px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            fontWeight: "500",

            transition: "background 0.2s ease",
          }}
        >
          Delete Team
        </button>
      </div>
    </div>
  );
}
