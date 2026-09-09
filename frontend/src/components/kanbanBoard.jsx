import { useState, useEffect } from "react";
import api from "../api/axios";

export default function KanbanBoard({ projectId }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    api.get(`/tasks/${projectId}`).then((res) => setTasks(res.data));
  }, [projectId]);

  const updateStatus = async (taskId, newStatus) => {
    await api.patch(`/tasks/${taskId}/status`, { status: newStatus });

    const res = await api.get(`/tasks/project/${projectId}`);
    setTasks(res.data);
  };

  const columns = {
    pending: tasks.filter((t) => t.status === "pending"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    done: tasks.filter((t) => t.status === "done"),
  };

  return (
    <div className="kanban">
      {Object.entries(columns).map(([status, items]) => (
        <div key={status} className="column">
          <h3>{status.replace("_", " ")}</h3>

          {items.map((task) => (
            <div
              key={task.id}
              className="task"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("taskId", task.id);
              }}
            >
              <strong>{task.title}</strong>
              {task.assigned && (
                <div className="assigned">Assigned: {task.assigned.email}</div>
              )}
            </div>
          ))}

          <div
            className="dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const taskId = e.dataTransfer.getData("taskId");
              updateStatus(taskId, status);
            }}
          >
            Drop here
          </div>
        </div>
      ))}
    </div>
  );
}
