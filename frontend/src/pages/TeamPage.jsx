import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function TeamPage() {
  const { teamId } = useParams();
  const nav = useNavigate();

  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [error, setError] = useState("");

  const fetchTeam = async () => {
    const res = await api.get(`/teams/${teamId}`);
    setTeam(res.data);
  };

  const fetchMembers = async () => {
    const res = await api.get(`/teams/${teamId}/members`);
    setMembers(res.data);
  };

  useEffect(() => {
    fetchTeam();
    fetchMembers();
  }, [teamId]);

  const addMember = async () => {
    if (!newMemberEmail.trim()) return;
    try {
      await api.post(`/teams/${teamId}/members`, { email: newMemberEmail });
      setNewMemberEmail("");
      fetchMembers();
    } catch (err) {
      setError(err.response?.data?.message || "Error adding member");
    }
  };

  const removeMember = async (membershipId) => {
    try {
      await api.delete(`/teams/${teamId}/members/${membershipId}`);
      fetchMembers();
    } catch {
      setError("Error removing member");
    }
  };

  const updateRole = async (membershipId, role) => {
    try {
      await api.put(`/teams/${teamId}/members/${membershipId}`, { role });
      fetchMembers();
    } catch {
      setError("Error updating role");
    }
  };

  const updateTeamName = async () => {
    try {
      await api.put(`/teams/${teamId}`, { name: team.name });
      fetchTeam();
    } catch {
      setError("Error updating team name");
    }
  };

  if (!team) return <div className="page">Loading team...</div>;

  // Build hierarchy
  const owner = members.find((m) => m.role === "owner");
  const admins = members.filter((m) => m.role === "admin");
  const normalMembers = members.filter((m) => m.role === "member");

  return (
    <div className="page team-page">
      <div className="team-header">
        <div>
          <h1>{team.name}</h1>
          <p>Created: {new Date(team.createdAt).toLocaleDateString()}</p>
          {owner && <p>Owner: {owner.user.name}</p>}
        </div>

        <button className="accent-btn" onClick={() => nav("/dashboard")}>
          Back
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {/* Hierarchy */}
      <div className="card">
        <h2>Team Hierarchy</h2>

        <div className="hierarchy-section">
          <h3>Owner</h3>
          {owner ? (
            <div className="member-row">
              <span>{owner.user.name}</span>
              <span className="role-tag">owner</span>
            </div>
          ) : (
            <p>No owner assigned.</p>
          )}

          <h3>Admins</h3>
          {admins.length === 0 && <p>No admins yet.</p>}
          {admins.map((m) => (
            <div key={m.id} className="member-row">
              <span>{m.user.name}</span>
              <span className="role-tag">admin</span>

              {team.role === "owner" && (
                <button
                  className="small-btn"
                  onClick={() => updateRole(m.id, "member")}
                >
                  Demote
                </button>
              )}
            </div>
          ))}

          <h3>Members</h3>
          {normalMembers.length === 0 && <p>No members yet.</p>}
          {normalMembers.map((m) => (
            <div key={m.id} className="member-row">
              <span>{m.user.name}</span>
              <span className="role-tag">member</span>

              {team.role === "owner" && (
                <>
                  <button
                    className="small-btn"
                    onClick={() => updateRole(m.id, "admin")}
                  >
                    Promote
                  </button>
                  <button
                    className="small-btn danger"
                    onClick={() => removeMember(m.id)}
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Member */}
      {team.role === "owner" && (
        <div className="card">
          <h2>Add Member</h2>
          <div className="add-member">
            <input
              type="email"
              placeholder="Member email"
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
            />
            <button className="accent-btn" onClick={addMember}>
              Add
            </button>
          </div>
        </div>
      )}

      {/* Team Settings */}
      {team.role === "owner" && (
        <div className="card">
          <h2>Team Settings</h2>

          <div className="settings-row">
            <label>Team Name</label>
            <input
              type="text"
              value={team.name}
              onChange={(e) =>
                setTeam((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <button className="accent-btn" onClick={updateTeamName}>
              Save
            </button>
          </div>

          <button
            className="danger-btn"
            onClick={async () => {
              await api.delete(`/teams/${teamId}`);
              nav("/Kanbanboard");
            }}
          >
            Delete Team
          </button>
        </div>
      )}
    </div>
  );
}
