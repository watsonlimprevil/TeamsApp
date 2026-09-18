import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppSettings from "../pages/AppSettings";
import KanbanBoard from "../components/kanbanBoard";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Team from "../pages/Team";
import Project from "../settings/Projetct";
import SettingsPageWrapper from "../settings/SettingsPageWrapper";
import ProfileSettings from "../settings/ProfileSettings";
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/kanbanboard" element={<KanbanBoard />} />
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/team/:id" element={<Team />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/project/:id" element={<Project />} />
        <Route path="/profile" element={<ProfileSettings />} />
        <Route path="team/:id/settings" element={<SettingsPageWrapper />} />
        <Route path="/settings" element={<AppSettings />} />
      </Routes>
    </BrowserRouter>
  );
}
