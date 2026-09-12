import { useState, useEffect } from "react";

export default function WorkspaceSettings() {
  const [workspace, setWorkspace] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Editable fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  // Invite member
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  // Update workspace
  const [savingWorkspace, setSavingWorkspace] = useState(false);

  // Leave workspace
  const [leaving, setLeaving] = useState(false);

  // Transfer ownership
  const [newOwnerId, setNewOwnerId] = useState("");

  useEffect(() => {
    async function loadWorkspace() {
      try {
        // TODO: Replace with backend call
        const workspaceData = {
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

        setWorkspace(workspaceData);
        setMembers(memberData);
        setName(workspaceData.name);
        setDescription(workspaceData.description);
      } catch (err) {
        console.error("Failed to load workspace:", err);
      } finally {
        setLoading(false);
      }
    }

    loadWorkspace();
  }, []);

  // Invite member
  async function handleInvite() {
    if (!inviteEmail.trim()) return;

    setInviting(true);
    try {
      // TODO: backend call
      const newMember = {
        id: Date.now(),
        name: inviteEmail,
        role: "Member",
      };

      setMembers((prev) => [...prev, newMember]);
      setInviteEmail("");
    } catch (err) {
      console.error("Failed to invite member:", err);
    } finally {
      setInviting(false);
    }
  }

  // Remove member
  async function handleRemoveMember(id) {
    const confirmRemove = window.confirm("Remove this member?");
    if (!confirmRemove) return;

    try {
      // TODO: backend call
      setMembers((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error("Failed to remove member:", err);
    }
  }

  // Update workspace name + description
  async function handleSaveWorkspace() {
    setSavingWorkspace(true);
    try {
      // TODO: backend call
      setWorkspace((prev) => ({
        ...prev,
        name,
        description,
      }));
    } catch (err) {
      console.error("Failed to update workspace:", err);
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
      // TODO: backend call
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Failed to leave workspace:", err);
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
      // TODO: backend call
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
    } catch (err) {
      console.error("Failed to transfer ownership:", err);
    }
  }

  // Delete workspace
  async function handleDeleteWorkspace() {
    const confirmDelete = window.confirm(
      "This will permanently delete the workspace. Continue?",
    );
    if (!confirmDelete) return;

    try {
      // TODO: backend call
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Failed to delete workspace:", err);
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
