import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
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
        <Route path="/team/:id/settings" element={<SettingsPageWrapper />} />
      </Routes>
    </BrowserRouter>
  );
}
