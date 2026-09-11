export default function TeamMemberRow({
  member,
  teamRole,
  onPromote,
  onDemote,
  onTransfer,
  onRemove,
}) {
  return (
    <div className="team-row">
      <div className="list-item">
        <p>{member.name}</p>
        <span className="role-badge">{member.role}</span>
      </div>

      {teamRole === "owner" && (
        <div className="actions">
          {member.role === "member" && (
            <button onClick={() => onPromote(member.id)}>Promote</button>
          )}

          {member.role === "admin" && (
            <button onClick={() => onTransfer(member.id)}>
              Transfer Ownership
            </button>
          )}

          <button onClick={() => onRemove(member.id)}>Remove</button>
        </div>
      )}

      {teamRole === "admin" && member.role !== "owner" && (
        <div className="actions">
          <button onClick={() => onRemove(member.id)}>Remove</button>
        </div>
      )}
    </div>
  );
}
