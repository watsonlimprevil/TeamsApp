import { useState, useEffect } from "react";

export default function WorkspaceSettings() {
  const [workspace, setWorkspace] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Invite member state
  const [memberEmail, setMemberEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    async function loadWorkspace() {
      try {
        // TODO: Replace with your backend call
        const data = {
          id: 1,
          name: "Engineering Team",
          description: "Main development workspace",
          ownerId: 1,
        };

        const memberData = [
          { id: 1, name: "Watson", role: "Owner" },
          { id: 2, name: "Sarah", role: "Member" },
          { id: 3, name: "John", role: "Member" },
        ];

        setWorkspace(data);
        setMembers(memberData);
      } catch (err) {
        console.error("Failed to load workspace:", err);
      } finally {
        setLoading(false);
      }
    }

    loadWorkspace();
  }, []);

  // Invite member handler
  async function handleInvite() {
    if (!memberEmail.trim()) return;

    setInviting(true);
    try {
      // TODO: Replace with your backend call
      // await fetch(`/api/workspace/${workspace.id}/invite`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email: memberEmail }),
      // });

      // Mock new member
      const newMember = {
        id: Date.now(),
        name: memberEmail,
        role: "Member",
      };

      setMembers((prev) => [...prev, newMember]);
      setMemberEmail("");
    } catch (err) {
      console.error("Failed to invite member:", err);
    } finally {
      setInviting(false);
    }
  }

  if (loading) return <p>Loading workspace...</p>;

  return (
    <div className="settings-panel">
      <h2>Workspace Settings</h2>

      {/* Workspace Info */}
      <div className="workspace-info">
        <label>
          Workspace Name
          <input type="text" value={workspace.name} readOnly />
        </label>

        <label>
          Description
          <textarea value={workspace.description} readOnly />
        </label>
      </div>

      {/* Members List */}
      <div className="workspace-members">
        <h3>Members</h3>
        <ul>
          {members.map((m) => (
            <li key={m.id}>
              {m.name} — <strong>{m.role}</strong>
            </li>
          ))}
        </ul>
      </div>

      {/* Invite Member */}
      <div className="workspace-invite">
        <h3>Invite Member</h3>

        <input
          type="email"
          placeholder="User email"
          value={memberEmail}
          onChange={(e) => setMemberEmail(e.target.value)}
        />

        <button onClick={handleInvite} disabled={inviting}>
          {inviting ? "Inviting..." : "Invite Member"}
        </button>
      </div>
    </div>
  );
}
