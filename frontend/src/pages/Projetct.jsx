import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import KanbanBoard from "../components/kanbanBoard";

export default function Project() {
  const { id } = useParams(); // MUST CALL useParams()
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    api.get(`/projects/${id}`).then((res) => setProject(res.data));
    api.get(`/tasks/project/${id}`).then((res) => setTasks(res.data));
  }, [id]);

  return (
    <div style={{ padding: "20px" }}>
      {project && (
        <>
          <h1>{project.name}</h1>
          <p>Created: {new Date(project.createdAt).toLocaleDateString()}</p>
        </>
      )}

      <h2>Kanban Board</h2>

      <KanbanBoard tasks={tasks} setTasks={setTasks} projectId={id} />
    </div>
  );
}
