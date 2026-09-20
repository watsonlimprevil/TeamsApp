import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppSettings from "../pages/AppSettings";
import KanbanBoard from "../components/kanbanBoard";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Team from "../pages/Team";
import Project from "../settings/Projetct";

import TeamPage from "../pages/TeamPage";
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/kanbanboard" element={<KanbanBoard />} />
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/teams/:id" element={<Team />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/project/:id" element={<Project />} />
        <Route path="/settings" element={<AppSettings />} />
        <Route path="/team/:teamId" element={<TeamPage />} />
      </Routes>
    </BrowserRouter>
  );
}
