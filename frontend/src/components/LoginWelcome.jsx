export default function LoginWelcome() {
  return (
    <>
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
      <div
        style={{
          textAlign: "center",
          color: "white",
          marginBottom: "30px",
          opacity: 0,
          animation: "fadeIn 1.5s ease forwards",
        }}
      >
        <h1
          style={{ fontSize: "42px", fontWeight: "800", marginBottom: "10px" }}
        >
          Welcome To TeamsApp
        </h1>
        <p style={{ fontSize: "18px", opacity: 0.85, marginBottom: "8px" }}>
          Your all-in-one workflow and team management platform.
        </p>
        <p style={{ fontSize: "20px", fontWeight: "600", color: "#cfcfcf" }}>
          We make tracking workflows hassle-free.
        </p>
      </div>
    </>
  );
}
