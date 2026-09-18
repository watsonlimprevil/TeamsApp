const btnStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  borderRadius: "10px",
  border: "none",
  backgroud: "#1e1e1e",
  color: "white",
  cursor: " pointer",
  fontSize: "14px",
};

export default function AssistantWindow({ userState, onClose }) {
  const messages =
    userState === "empty"
      ? [
          "Hey! looks like youre just getting started",
          "You dont have any teams or projects yet",
          "Want help created your first team or projects",
        ]
      : [
          "Welcome back!",
          "Need help with your teams or projects?",
          "I can suggest actions to keep things moving",
        ];

  return (
    <div
      style={{
        position: "fixed",
        bottom: "80px",
        right: "20px",
        width: "320px",
        background: "rgba(0,0,0,0.8)",
        backdropFilter: "blur(10px)",
        padding: "20px",
        borderRadius: "16px",
        color: "white",
        boxShadow: "opx 8px 25px rgba(0,0,0,0.45)",
        zIndex: 60,
      }}
    >
      <div
        style={{
          marginBottom: "15px",
          fontSize: "18px",
          fontWeight: "600",
        }}
      >
        Assistant
      </div>
      {messages.msp((m, i) => (
        <div key={i} style={{ marginBottom: "8px", fontSize: "14px" }}>
          {m}
        </div>
      ))}
      {userState === "empty" ? (
        <>
          <button style={btnStyle}>Create Your first Team</button>
          <button style={btnStyle}>Create your first Project</button>
          <button style={btnStyle}>Show me around</button>
        </>
      ) : (
        <>
          <button style={btnStyle}>Suggest new actions</button>
          <button style={btnStyle}>Summarize my activity</button>
          <button style={btnStyle}>Help plan a proiject</button>
        </>
      )}
      <button
        onClick={onclose}
        style={{
          marginTop: "10px",
          background: "transparent",
          border: "none",
          color: "#ccc",
          cursor: "pointer",
          fontSize: "14px",
        }}
      >
        Close
      </button>
    </div>
  );
}
