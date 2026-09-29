import { useEffect, useRef, useState } from "react";
import api from "../api/axios";
import { Link, useParams } from "react-router-dom";
import TeamMemberRow from "../components/TeamMemberRow";
import { useNavigate } from "react-router-dom";
export default function Team() {
  const { id } = useParams();
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [memberEmail, setMemberEmail] = useState("");
  const background = team?.backgroundUrl || "/team-default-bg.jpg";
  const [memberName, setMemberName] = useState("");
  const fileInputRef = useRef(null);
  const nav = useNavigate();
  function triggerUpload() {
    fileInputRef.current.click();
  }
  console.log("testing saving");

  const [showTeamPage, setShowTeamPage] = useState(false);

  // You MUST know your role in this team
  // You already fetch team details, so team.role is available
  const teamRole = team?.role; // owner/admin/member

  async function handleBackgroundUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("background", file);

    const res = await api.post(`/teams/${team.id}/background`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    setTeam((prev) => ({ ...prev, backgroundUrl: res.data.backgroundUrl }));
  }

  useEffect(() => {
    api.get(`/teams/${id}`).then((res) => setTeam(res.data));
    api.get(`/projects/team/${id}`).then((res) => setProjects(res.data));
  }, [id]);

  useEffect(() => {
    api.get(`/teams/${id}/members`).then((res) => setMembers(res.data));
  }, [id]);

  const refreshMembers = async () => {
    const res = await api.get(`/teams/${id}/members`);
    setMembers(res.data);
  };

  const createProject = async () => {
    if (!projectName.trim()) return;

    await api.post("/projects", {
      name: projectName,
      teamId: Number(id),
    });

    setProjectName("");
    const res = await api.get(`/projects/team/${id}`);
    setProjects(res.data);
  };

  const addMember = async () => {
    if (!memberEmail.trim()) return;

    await api.post(`/teams/${id}/members`, {
      email: memberEmail,
      name: memberName,
    });
    setMemberName("");

    setMemberEmail("");
    refreshMembers();
  };

  // ⭐ ROLE MANAGEMENT FUNCTIONS
  const promoteMember = async (userId) => {
    await api.patch(`/teams/${id}/members/${userId}/promote`);
    refreshMembers();
  };

  const demoteMember = async (userId) => {
    await api.patch(`/teams/${id}/members/${userId}/demote`);
    refreshMembers();
  };

  const transferOwnership = async (userId) => {
    await api.patch(`/teams/${id}/transfer/${userId}`);
    refreshMembers();
  };
  const removeMember = async (userId) => {
    await api.delete(`/teams/${id}/members/${userId}`);
    refreshMembers();
  };

  return (
    <div>
      <h2>Team Section</h2>
      <div>
        <Link to={`/team/${id}`} className="team-dashboard">
          Team Dashboard
        </Link>
      </div>
      <button className="accent-btn-teams" onClick={() => nav("/dashboard")}>
        Back
      </button>
      <div className="member-inputs">
        <input
          type="text"
          placeholder="User email"
          value={memberEmail}
          onChange={(e) => setMemberEmail(e.target.value)}
          className="team-input"
        />
        <input
          type="text"
          placeholder="User name"
          value={memberName}
          onChange={(e) => setMemberName(e.target.value)}
          className="team-input"
        />
        <button onClick={addMember} className="add-member-btn">
          Add Member
        </button>
      </div>

      {/* ⭐ MODULAR MEMBER LIST */}
      <h2>Team Members</h2>
      <div>
        {members.map((m) => (
          <TeamMemberRow
            key={m.id}
            member={m}
            teamRole={teamRole}
            onPromote={promoteMember}
            onDemote={demoteMember}
            onTransfer={transferOwnership}
            onRemove={removeMember}
          />
        ))}
      </div>

      {team && (
        <div
          className="team-cover"
          onClick={triggerUpload}
          style={{
            backgroundImage: `url(${background})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            height: "220px",
            borderRadius: "12px",
            position: "relative",
          }}
        >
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
      )}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleBackgroundUpload}
      />

      <h1>Projects</h1>
      <div className="project-form">
        <input
          type="text"
          placeholder="project name"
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
  );
}
