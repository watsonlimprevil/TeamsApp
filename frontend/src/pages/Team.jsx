import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link, useParams } from "react-router-dom";

export default function Team() {
  const { id } = useParams();
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [memberEmail, setMemberEmail] = useState("");

  useEffect(() => {
    api.get(`/teams/${id}`).then((res) => setTeam(res.data));
    api.get(`/projects/team/${id}`).then((res) => setProjects(res.data));
  }, [id]);

  useEffect(() => {
    api.get(`/teams/${id}/members`).then((res) => setMembers(res.data));
  });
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

    await api.post(`/teams/${id}/members`, { email: memberEmail });

    setMemberEmail("");

    const res = await api.get(`/teams/${id}/members`);
    setMembers(res.data);
  };

  return (
    <div>
      <h2>Team members</h2>
      <input
        type="text"
        placeholder="User email"
        value={memberEmail}
        onChange={(e) => setMemberEmail(e.target.value)}
      />
      <button onClick={addMember}>Add Member</button>
      <ul>
        {members.map((m) => (
          <li key={m.user.id}>{m.user.name || m.user.email}</li>
        ))}
      </ul>
      {team && (
        <div>
          <h1>{team.name}</h1>
          <p>Created: {new Date(team.createdAt).toLocaleDateString()}</p>
        </div>
      )}
      <h1>Projects</h1>
      <input
        type="text"
        placeholder="project name"
        value={projectName}
        onChange={(e) => setProjectName(e.target.value)}
      />
      <button onClick={createProject}>Create Project</button>
      {projects.map((p) => (
        <Link key={p.id} to={`/project/${p.id}`}>
          <div>{p.name}</div>
        </Link>
      ))}
    </div>
  );
}
