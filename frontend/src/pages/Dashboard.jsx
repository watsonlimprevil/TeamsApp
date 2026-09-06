import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [teams, setTeams] = useState([]);
  const [teamName, setTeamName] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/dashboard/stats").then((res) => setStats(res.data));

    api.get("/teams/my").then((res) => setTeams(res.data));
  }, []);

  const createTeam = async () => {
    if (!teamName.trim()) return;

    await api.post("/teams", { name: teamName });
    setTeamName("");

    const res = await api.get("/teams/my");
    setTeams(res.data);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Dashboard</h1>
      {stats && (
        <div style={{ marginBottom: "20px" }}>
          <h2>Quick Stats</h2>
          <div>Total Teams : {stats.team}</div>
          <div>Total Projects : {stats.projects}</div>
          <div>Total Tasks : {stats.tasks}</div>
          <div>Completed Tasks : {stats.tasksCompleted}</div>
        </div>
      )}

      <div style={{ marginBottom: "20px" }}>
        <h2>Create Team</h2>
        <input
          type="text"
          placeholder="Team Name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
        />
        <button onClick={createTeam}>Create Team</button>
      </div>

      <div>
        <h2>Your Teams</h2>
        {teams.length === 0 && <p>You have no teams yet</p>}
        {teams.map((t) => (
          <Link key={t.id} to={`/team/${t.id}`}>
            <div>{t.name}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
