import { useState, useEffect } from "react";
import api from "../../api/axios"; // adjust path if needed

export default function WorkspaceSettings({ workspaceId }) {
  const [workspace, setWorkspace] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  const [savingWorkspace, setSavingWorkspace] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const [newOwnerId, setNewOwnerId] = useState("");

  // Load workspace + members
  useEffect(() => {
    async function loadWorkspace() {
      try {
        const wsRes = await api.get(`/api/workspace/${workspaceId}`);
        const membersRes = await api.get(
          `/api/workspace/${workspaceId}/members`,
        );

        setWorkspace(wsRes.data);
        setMembers(membersRes.data);

        setName(wsRes.data.name);
        setDescription(wsRes.data.description);
      } catch (err) {
        console.error("Failed to load workspace:", err);
        alert("Failed to load workspace.");
      } finally {
        setLoading(false);
      }
    }

    loadWorkspace();
  }, [workspaceId]);

  // Invite member
  async function handleInvite() {
    if (!inviteEmail.trim()) return;

    setInviting(true);
    try {
      const res = await api.post(`/api/workspace/${workspaceId}/invite`, {
        email: inviteEmail,
      });

      setMembers((prev) => [...prev, res.data]);
      setInviteEmail("");
    } catch (err) {
      console.error("Failed to invite member:", err);
      alert("Failed to invite member.");
    } finally {
      setInviting(false);
    }
  }

  // Remove member
  async function handleRemoveMember(id) {
    const confirmRemove = window.confirm("Remove this member?");
    if (!confirmRemove) return;

    try {
      await api.delete(`/api/workspace/${workspaceId}/members/${id}`);
      setMembers((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error("Failed to remove member:", err);
      alert("Failed to remove member.");
    }
  }

  // Update workspace name + description
  async function handleSaveWorkspace() {
    setSavingWorkspace(true);
    try {
      const res = await api.put(`/api/workspace/${workspaceId}`, {
        name,
        description,
      });

      setWorkspace(res.data);
      alert("Workspace updated successfully.");
    } catch (err) {
      console.error("Failed to update workspace:", err);
      alert("Failed to update workspace.");
    } finally {
      setSavingWorkspace(false);
    }
  }

  // Leave workspace
  async function handleLeaveWorkspace() {
    const confirmLeave = window.confirm("Are you sure you want to leave?");
    if (!confirmLeave) return;

    setLeaving(true);
    try {
      await api.post(`/api/workspace/${workspaceId}/leave`);
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Failed to leave workspace:", err);
      alert("Failed to leave workspace.");
    } finally {
      setLeaving(false);
    }
  }

  // Transfer ownership
  async function handleTransferOwnership() {
    if (!newOwnerId) return;

    const confirmTransfer = window.confirm("Transfer ownership?");
    if (!confirmTransfer) return;

    try {
      await api.post(`/api/workspace/${workspaceId}/transfer`, {
        newOwnerId: Number(newOwnerId),
      });

      // Update UI
      setWorkspace((prev) => ({
        ...prev,
        ownerId: Number(newOwnerId),
      }));

      setMembers((prev) =>
        prev.map((m) =>
          m.id === Number(newOwnerId)
            ? { ...m, role: "Owner" }
            : { ...m, role: "Member" },
        ),
      );

      alert("Ownership transferred.");
    } catch (err) {
      console.error("Failed to transfer ownership:", err);
      alert("Failed to transfer ownership.");
    }
  }

  // Delete workspace
  async function handleDeleteWorkspace() {
    const confirmDelete = window.confirm(
      "This will permanently delete the workspace. Continue?",
    );
    if (!confirmDelete) return;

    try {
      await api.delete(`/api/workspace/${workspaceId}`);
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Failed to delete workspace:", err);
      alert("Failed to delete workspace.");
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
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <button onClick={handleSaveWorkspace} disabled={savingWorkspace}>
          {savingWorkspace ? "Saving..." : "Save Workspace"}
        </button>
      </div>

      {/* Members */}
      <div className="workspace-members">
        <h3>Members</h3>
        <ul>
          {members.map((m) => (
            <li key={m.id}>
              {m.name} — <strong>{m.role}</strong>
              {m.role !== "Owner" && (
                <button onClick={() => handleRemoveMember(m.id)}>Remove</button>
              )}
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
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
        />
        <button onClick={handleInvite} disabled={inviting}>
          {inviting ? "Inviting..." : "Invite"}
        </button>
      </div>

      {/* Transfer Ownership */}
      <div className="workspace-transfer">
        <h3>Transfer Ownership</h3>
        <select
          value={newOwnerId}
          onChange={(e) => setNewOwnerId(e.target.value)}
        >
          <option value="">Select new owner</option>
          {members
            .filter((m) => m.role !== "Owner")
            .map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
        </select>

        <button onClick={handleTransferOwnership}>Transfer</button>
      </div>

      {/* Leave Workspace */}
      <div className="workspace-actions">
        <button onClick={handleLeaveWorkspace} disabled={leaving}>
          {leaving ? "Leaving..." : "Leave Workspace"}
        </button>
      </div>

      {/* Danger Zone */}
      <div className="danger-zone">
        <h3>Danger Zone</h3>
        <button onClick={handleDeleteWorkspace} className="danger">
          Delete Workspace
        </button>
      </div>
    </div>
  );
}
