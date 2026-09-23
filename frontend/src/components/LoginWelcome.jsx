export default function LoginWelcome({ visible }) {
  return (
    <div
      style={{
        textAlign: "center",
        color: "white",
        marginBottom: "30px",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(-10px)",
        transition: "opacity 1.2s ease, transform 1.2s ease",
        pointerEvents: "none",
        position: "absolute",
        top: "10%",
      }}
    >
      <h1 style={{ fontSize: "42px", fontWeight: "800", marginBottom: "10px" }}>
        TeamsApp
      </h1>

      <p style={{ fontSize: "18px", opacity: 0.85, marginBottom: "8px" }}>
        Your all‑in‑one workflow and team management platform.
      </p>

      <p style={{ fontSize: "20px", fontWeight: "600", color: "#cfcfcf" }}>
        We make tracking workflows hassle‑free.
      </p>
    </div>
  );
}
