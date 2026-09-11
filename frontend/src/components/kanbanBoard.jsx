import { useState } from "react";
import api from "../api/axios.js";
import { useNavigate } from "react-router-dom";
import AnalyticsPanel from "./AnalyticsPanel.jsx";
import SettingsPanel from "./SettingsPanel.jsx";
import TaskNotesModal from "./TaskNotesModal.jsx"; // ← NEW IMPORT

export default function KanbanBoard({ tasks, setTasks, projectId }) {
  const [newTask, setNewTask] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  // NEW — modal state
  const [selectedTask, setSelectedTask] = useState(null);

  const nav = useNavigate();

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

  const startRename = (task) => {
    setEditingTask(task.id);
    setEditingTitle(task.title);
  };

  const saveRename = async () => {
    if (!editingTitle.trim()) return;

    await api.put(`/tasks/${editingTask}`, { title: editingTitle });
    setEditingTask(null);
    refreshTasks();
  };

  const deleteTask = async (taskId) => {
    console.log("Deleting task:", taskId);
    const res = await api.delete(`/tasks/${taskId}`);
    console.log("Delete response:", res.data);

    await refreshTasks();
    console.log("Tasks refreshed");
  };

  const columns = {
    pending: tasks.filter((t) => t.status === "pending"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    done: tasks.filter((t) => t.status === "done"),
  };

  return (
    <div className="kanban">
      <div className="settings-btn">
        <button onClick={() => setShowSettings(true)}>Settings</button>
      </div>

      {showSettings && (
        <SettingsPanel
          projectId={projectId}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Back Button */}
      <div className="back-btn">
        <button
          onClick={() => nav("/dashboard")}
          style={{
            padding: "8px 16px",
            background: "#1e1e1e",
            color: "#fff",
            border: "1px solid #333",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 500,
            transition: "all 0.2s ease",
          }}
        >
          Back
        </button>
      </div>

      {/* Add Task */}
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

      <AnalyticsPanel tasks={tasks} />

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
                {/* Title + Notes Icon */}
                <div className="task-title-row">
                  {editingTask === task.id ? (
                    <input
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveRename()}
                      onBlur={saveRename}
                      autoFocus
                    />
                  ) : (
                    <strong>{task.title}</strong>
                  )}

                  {/* Notes indicator */}
                  {task.notes && task.notes.trim() !== "" && (
                    <span className="task-has-notes">📝</span>
                  )}
                </div>

                {/* Notes Button */}
                <button
                  className="task-notes-btn"
                  onClick={() => setSelectedTask(task)}
                >
                  Notes
                </button>

                {/* Controls */}
                <div className="task-controls">
                  <button onClick={() => startRename(task)}>✎</button>
                  <button onClick={() => deleteTask(task.id)}>🗑</button>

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

      {/* Notes Modal */}
      {selectedTask && (
        <TaskNotesModal
          task={selectedTask}
          teamId={selectedTask.teamId}
          projectId={selectedTask.projectId}
          refreshTasks={refreshTasks}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}
