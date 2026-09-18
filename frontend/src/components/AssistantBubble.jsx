export default function AssistantBubble({ onOpen }) {
  return (
    <div
      onClick={onOpen}
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        background: "linear-gradient(135deg , #6a11cb , #2575fx)",
        color: "white",
        padding: "14px 18px",
        borderRadius: "50px",
        cursor: "pointer",
        boxShadow: "0px 4px 12px rgba(0,0,0,0.3)",
        fontWeight: "600",
        zIndex: 50,
      }}
    >
      👋 Need help?
    </div>
  );
}
