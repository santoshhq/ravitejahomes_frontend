"use client";

import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Mail, ShieldCheck, UserRound } from "lucide-react";

const inputStyle = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "0.5rem",
  fontSize: "0.9rem",
  outline: "none",
};

export default function UsersPage() {
  const { requestOtp, verifyOtp, fetchProfile, userProfile, userToken, logoutUser } = useUserAuthStore();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState({ request: false, verify: false, profile: false });

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading((p) => ({ ...p, request: true }));
    setStatus(null);
    try {
      await requestOtp(email);
      setStatus({ type: "success", msg: "OTP sent to email." });
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "OTP request failed" });
    } finally {
      setLoading((p) => ({ ...p, request: false }));
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading((p) => ({ ...p, verify: true }));
    setStatus(null);
    try {
      await verifyOtp(email, otp);
      setStatus({ type: "success", msg: "OTP verified. Token saved." });
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "OTP verification failed" });
    } finally {
      setLoading((p) => ({ ...p, verify: false }));
    }
  };

  const handleProfile = async () => {
    setLoading((p) => ({ ...p, profile: true }));
    setStatus(null);
    try {
      await fetchProfile();
      setStatus({ type: "success", msg: "Profile loaded." });
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Profile fetch failed" });
    } finally {
      setLoading((p) => ({ ...p, profile: false }));
    }
  };

  return (
    <AdminLayout title="Users" subtitle="OTP login and user profile">
      <div style={{ display: "grid", gap: "2rem", fontFamily: "'Space Grotesk', sans-serif" }}>
        {status && (
          <div
            style={{
              padding: "0.85rem 1rem",
              borderRadius: "0.75rem",
              border: `1px solid ${status.type === "success" ? "#bbf7d0" : "#fecaca"}`,
              background: status.type === "success" ? "#f0fdf4" : "#fef2f2",
              color: status.type === "success" ? "#166534" : "#b91c1c",
              fontWeight: 600,
            }}
          >
            {status.msg}
          </div>
        )}

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <Mail size={18} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Request OTP</h3>
          </div>
          <form onSubmit={handleRequestOtp} style={{ display: "grid", gap: "1rem" }}>
            <input style={inputStyle} type="email" placeholder="user@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button type="submit" style={{ background: "#0f172a", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>
              {loading.request ? "Sending..." : "Send OTP"}
            </button>
          </form>
        </section>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <ShieldCheck size={18} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Verify OTP</h3>
          </div>
          <form onSubmit={handleVerifyOtp} style={{ display: "grid", gap: "1rem" }}>
            <input style={inputStyle} placeholder="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} required />
            <button type="submit" style={{ background: "#eab308", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>
              {loading.verify ? "Verifying..." : "Verify"}
            </button>
          </form>
        </section>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <UserRound size={18} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>User Profile</h3>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem" }}>
            <button onClick={handleProfile} style={{ background: "#0f172a", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>
              {loading.profile ? "Loading..." : "Load Profile"}
            </button>
            <button onClick={logoutUser} style={{ background: "#fff1f2", color: "#ef4444", border: "1px solid #fecaca", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>
              Clear User Token
            </button>
          </div>
          {userToken && (
            <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "0.75rem" }}>Token stored.</div>
          )}
          {userProfile ? (
            <pre style={{ background: "#0f172a", color: "#e2e8f0", padding: "1rem", borderRadius: "0.75rem", overflowX: "auto", fontSize: "0.8rem" }}>
{JSON.stringify(userProfile, null, 2)}
            </pre>
          ) : (
            <p style={{ color: "#94a3b8" }}>No profile loaded.</p>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
