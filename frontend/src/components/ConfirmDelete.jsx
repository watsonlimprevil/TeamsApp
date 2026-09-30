export default function ConfirmDelete({ confirm, cancel, teamName }) {
  return (
    <div
      style={{
        backgeound: "#1e1e1e",
        padding: "16px",
        borderRadius: "10px",
        border: "1px solid #333",
        marginTop: "12px",
        maxWidth: "360px",
      }}
    >
      <h3 style={{ margin: "0 0 10px 0", color: "white" }}>{teamName}</h3>
      <p style={{ color: "#ccc", marginBottom: "16px", lineHeight: "1.4" }}>
        please be aware that deleting the team will also be deleting all the
        projects and tasks associated with it.
      </p>
      <div style={{ display: "flex", gap: "10px" }}>
        <button
          onClick={confirm}
          style={{
            background: "#d9534f",
            color: "white",
            padding: "8px 14px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            fontWeight: "500",
            flex: 1,
            transition: "background 0.2s ease",
          }}
        >
          Confirm
        </button>

        <button
          onClick={cancel}
          style={{
            background: "#444",
            color: "white",
            padding: "8px 14px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            flex: 1,
            fontWeight: "500",
            transition: "background 0.2s ease",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
