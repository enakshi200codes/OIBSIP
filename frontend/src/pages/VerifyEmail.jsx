
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

// Reuse an existing request for the same token.
const verificationRequests = new Map();

function verifyEmailRequest(token) {
  if (!verificationRequests.has(token)) {
    const request = fetch(
      `http://localhost:5000/api/auth/verify-email?token=${encodeURIComponent(token)}`
    ).then(async (response) => {
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Email verification failed.");
      }

      return data;
    });

    verificationRequests.set(token, request);
  }

  return verificationRequests.get(token);
}

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    let cancelled = false;

    if (!token) {
      setStatus("error");
      setMessage("Verification token is missing.");
      return;
    }

    verifyEmailRequest(token)
      .then((data) => {
        if (!cancelled) {
          setStatus("success");
          setMessage(data.message || "Email verified successfully!");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setStatus("error");
          setMessage(error.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#F4EBDD",
        padding: "20px",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "45px",
          borderRadius: "16px",
          textAlign: "center",
          maxWidth: "450px",
          width: "100%",
        }}
      >
        <h1 style={{ color: "#6E252B" }}>Crust & Co.</h1>

        <h2>
          {status === "loading"
            ? "Verifying..."
            : status === "success"
            ? "Email Verified!"
            : "Verification Failed"}
        </h2>

        <p>{message}</p>

        {status === "success" && (
          <Link to="/login">Continue to Login</Link>
        )}

        {status === "error" && (
          <Link to="/register">Back to Registration</Link>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;
