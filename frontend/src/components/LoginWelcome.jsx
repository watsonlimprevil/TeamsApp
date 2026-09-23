export default function LoginWelcome({ visible }) {
  const baseStyle = {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(10px)",
    transition: "opacity 1s ease, transform 1s ease",
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        color: "white",
        width: "40%",
        paddingLeft: "40px",
        pointerEvents: "none",
      }}
    >
      <h1
        style={{
          ...baseStyle,
          transitionDelay: visible ? "0.2s" : "0s",
          fontSize: "42px",
          fontWeight: "800",
          marginBottom: "10px",
        }}
      >
        TeamsApp
      </h1>

      <p
        style={{
          ...baseStyle,
          transitionDelay: visible ? "0.5s" : "0s",
          fontSize: "18px",
          opacity: 0.85,
          marginBottom: "8px",
        }}
      >
        Your all‑in‑one workflow and team management platform.
      </p>

      <p
        style={{
          ...baseStyle,
          transitionDelay: visible ? "0.8s" : "0s",
          fontSize: "20px",
          fontWeight: "600",
          color: "#cfcfcf",
        }}
      >
        We make tracking workflows hassle‑free.
      </p>
    </div>
  );
}
