import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        textAlign: "center",
        padding: "1rem",
      }}
    >
      <h1 style={{ fontSize: "4rem", marginBottom: "0.5rem" }}>404</h1>
      <h2 style={{ marginBottom: "1rem" }}>Page Not Found</h2>

      <p style={{ maxWidth: "400px", marginBottom: "1.5rem", color: "#666" }}>
        Sorry, the page you are looking for does not exist or has been moved.
      </p>

      <Link
        to="/"
        style={{
          padding: "0.6rem 1.2rem",
          backgroundColor: "#0d6efd",
          color: "#fff",
          borderRadius: "6px",
          textDecoration: "none",
        }}
      >
        Go Back Home
      </Link>
    </div>
  );
}
