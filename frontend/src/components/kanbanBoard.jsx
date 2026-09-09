import { useState } from "react";
import api from "../api/axios";

export default function KanbanBoard({ tasks, setTasks, projectId }) {
  const [newTaskTitle, setNewTaskTitle] = useState({
    pending: "",
    in_progress: "",
    done: "",
  });

  const updateStatus = async (taskId, newStatus) => {
    await api.put(`/tasks/${taskId}/status`, { status: newStatus });

    const res = await api.get(`/tasks/project/${projectId}`);
    setTasks(res.data);
  };

  const createTask = async (status) => {
    const title = newTaskTitle[status];
    if (!title.trim()) return;

    await api.post("/tasks", {
      title,
      projectId: Number(projectId),
      status,
    });

    setNewTaskTitle({ ...newTaskTitle, [status]: "" });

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

          <input
            className="add-task-input"
            type="text"
            placeholder="Add task..."
            value={newTaskTitle[status]}
            onChange={(e) =>
              setNewTaskTitle({ ...newTaskTitle, [status]: e.target.value })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") createTask(status);
            }}
          />
        </div>
      ))}
    </div>
  );
}
