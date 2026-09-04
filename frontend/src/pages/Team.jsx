import { useEffect, useState } from "react";
import api from "../api/axios";
import { useParams, Link } from "react-router-dom";

export default function Team() {
  const { id } = useParams();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    api.get(`/projects/team/${id}`).then((res) => setProjects(res.date));
  }, [id]);

  return (
    <div>
      <h1>Projects</h1>
      {projects.map((p) => (
        <Link key={p.id} to={`/project/${p.id}`}>
          <div>{p.name}</div>
        </Link>
      ))}
    </div>
  );
}
