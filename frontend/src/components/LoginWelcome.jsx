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
        color: "#00eaff",
        width: "40%",
        paddingLeft: "40px",
        pointerEvents: "none",
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      <h1
        style={{
          ...baseStyle,
          transitionDelay: visible ? "0.2s" : "0s",
          fontSize: "42px",
          fontWeight: "800",
          marginBottom: "10px",
          color: "#00eaff",
          textShadow: "0px 0px 6px rgba(0,0,0,0.9)",
        }}
      >
        Welcome To TeamsApp
      </h1>

      <p
        style={{
          ...baseStyle,
          transitionDelay: visible ? "0.5s" : "0s",
          fontSize: "18px",
          marginBottom: "8px",
          textShadow: "0px 0px 6px rgba(0,0,0,0.9)",
        }}
      >
        Your all‑in‑one workflow and team management platform
      </p>

      <p
        style={{
          ...baseStyle,
          transitionDelay: visible ? "0.8s" : "0s",
          fontSize: "20px",
          fontWeight: "600",
          color: "#00eaff",
          textShadow: "0px 0px 6px rgba(0,0,0,0.9)",
        }}
      >
        We make tracking workflows hassle‑free.
        <br>
          <strong>Lets get you started!</strong>
        </br>
      </p>
    </div>
  );
}
