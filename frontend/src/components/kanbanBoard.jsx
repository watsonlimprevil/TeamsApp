import { useState } from "react";
import api from "../api/axios";

export default function KanbanBoard({ tasks, setTasks, projectId }) {
  const [newTask, setNewTask] = useState("");

  const refreshTasks = async () => {
    const res = await api.get(`/tasks/project/${projectId}`);
    setTasks(res.data);
  };

  const createTask = async () => {
    if (!newTask.trim()) return;

    await api.post("/tasks", {
      title: newTask,
      projectId: Number(projectId),
      status: "pending",
    });

    setNewTask("");
    refreshTasks();
  };

  const updateStatus = async (taskId, newStatus) => {
    await api.put(`/tasks/${taskId}/status`, { status: newStatus });
    refreshTasks();
  };

  const moveLeft = (status) => {
    if (status === "in_progress") return "pending";
    if (status === "done") return "in_progress";
    return status;
  };

  const moveRight = (status) => {
    if (status === "pending") return "in_progress";
    if (status === "in_progress") return "done";
    return status;
  };

  const columns = {
    pending: tasks.filter((t) => t.status === "pending"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    done: tasks.filter((t) => t.status === "done"),
  };

  return (
    <div className="kanban">
      {/* Add Task Section */}
      <div className="add-task-bar">
        <input
          type="text"
          placeholder="Add new task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && createTask()}
        />
        <button onClick={createTask}>Add</button>
      </div>

      {/* Columns */}
      <div className="columns">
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

                {/* Arrow Controls */}
                <div className="task-controls">
                  <button
                    onClick={() => updateStatus(task.id, moveLeft(task.status))}
                  >
                    ←
                  </button>

                  <button
                    onClick={() =>
                      updateStatus(task.id, moveRight(task.status))
                    }
                  >
                    →
                  </button>
                </div>
              </div>
            ))}

            {/* Dropzone */}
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
    </div>
  );
}
