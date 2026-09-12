import { useState, useEffect } from "react";

export default function WorkspaceSettings() {
  const [workspace, setWorkspace] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWorkspace() {
      try {
        //ToDO: replace with your backend call

        const data = {
          id: 1,
          name: "Engineering Team",
          description: "Main development workspace",
          ownerId: 1,
        };

        const memberData = [
          { id: 1, name: "watson", role: "Owner" },
          { id: 2, name: "sarah", role: "Member" },
          { id: 3, name: "john", role: "Member" },
        ];
        setWorkspace(data);
        setMembers(memberData);
      } catch (err) {
        console.error("Failed to load workspace", err);
      } finally {
        setLoading(false);
      }
    }
    loadWorkspace();
  }, []);

  if (loading) return <p>Loading workspace...</p>;

  return (
    <div className="settings-panel">
      <h2>Workspace Settings</h2>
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

      <div className="workspace-members">
        <h3>Members</h3>
        <ul>
          {members.map((m) => (
            <li key={m.id}>
              {m.name} - <strong>{m.role}</strong>
            </li>
          ))}
        </ul>
      </div>

      <div className="workspace-actions">
        <button disabled>Invite Member (coming soon)</button>
        <button disabled>Leave workspace (coming soon)</button>
      </div>
    </div>
  );
}
