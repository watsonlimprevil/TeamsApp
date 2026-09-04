import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    api.get("/teams/my").then((res) => setTeams(res.data));
  }, []);

  return (
    <div>
      <h1>Your Teams</h1>
      {teams.map((t) => (
        <Link key={t.id} to={`/team/${t.id}`}>
          <div>{t.name}</div>
        </Link>
      ))}
    </div>
  );
}
