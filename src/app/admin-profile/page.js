"use client";

import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useAuthStore } from "@/store/authStore";
import { API_BASE } from "@/lib/apiConfig";
import { UserPlus, RefreshCw, Save, ShieldCheck } from "lucide-react";

const inputStyle = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "0.5rem",
  fontSize: "0.9rem",
  outline: "none",
};

export default function AdminProfilePage() {
  const { user, token, refreshToken } = useAuthStore();
  const [createForm, setCreateForm] = useState({
    fullname: "",
    mobile: "",
    email: "",
    password: "",
  });
  const [updateForm, setUpdateForm] = useState({
    fullname: user?.fullname || "",
    mobile: user?.mobile || "",
  });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState({ create: false, update: false, refresh: false });

  const adminId = user?.id || user?._id || user?.admin_id;

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading((p) => ({ ...p, create: true }));
    setStatus(null);

    try {
      const res = await fetch(`${API_BASE}/admin-registration/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to create admin");
      setStatus({ type: "success", msg: "Admin account created successfully." });
      setCreateForm({ fullname: "", mobile: "", email: "", password: "" });
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Creation failed" });
    } finally {
      setLoading((p) => ({ ...p, create: false }));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!adminId) {
      setStatus({ type: "error", msg: "Missing admin id. Please log in again." });
      return;
    }

    setLoading((p) => ({ ...p, update: true }));
    setStatus(null);

    try {
      const res = await fetch(`${API_BASE}/admin-registration/update-registration/${adminId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(updateForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to update admin profile");
      setStatus({ type: "success", msg: "Profile updated." });
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Update failed" });
    } finally {
      setLoading((p) => ({ ...p, update: false }));
    }
  };

  const handleRefresh = async () => {
    setLoading((p) => ({ ...p, refresh: true }));
    setStatus(null);
    try {
      const ok = await refreshToken();
      if (!ok) throw new Error("Token refresh failed. Please log in again.");
      setStatus({ type: "success", msg: "Token refreshed." });
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Refresh failed" });
    } finally {
      setLoading((p) => ({ ...p, refresh: false }));
    }
  };

  return (
    <AdminLayout
      title="Admin Profile"
      subtitle="Create and update admin accounts"
      headerAction={
        <button
          onClick={handleRefresh}
          disabled={loading.refresh}
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "0.5rem",
            padding: "0.6rem 1rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            cursor: loading.refresh ? "wait" : "pointer",
            color: "#475569",
            fontWeight: 600,
          }}
        >
          <RefreshCw size={16} /> {loading.refresh ? "Refreshing" : "Refresh Token"}
        </button>
      }
    >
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

        <section style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <ShieldCheck size={20} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Update Current Admin</h3>
          </div>
          <form onSubmit={handleUpdate} style={{ display: "grid", gap: "1rem" }}>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Full Name</label>
              <input
                style={inputStyle}
                value={updateForm.fullname}
                onChange={(e) => setUpdateForm((p) => ({ ...p, fullname: e.target.value }))}
                placeholder="Full name"
              />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Mobile</label>
              <input
                style={inputStyle}
                value={updateForm.mobile}
                onChange={(e) => setUpdateForm((p) => ({ ...p, mobile: e.target.value }))}
                placeholder="Mobile number"
              />
            </div>
            <button
              type="submit"
              disabled={loading.update}
              style={{
                background: "#eab308",
                border: "none",
                color: "white",
                padding: "0.8rem 1.2rem",
                borderRadius: "0.6rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                cursor: loading.update ? "wait" : "pointer",
              }}
            >
              <Save size={16} /> {loading.update ? "Updating" : "Save Changes"}
            </button>
          </form>
        </section>

        <section style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <UserPlus size={20} color="#0f172a" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Create New Admin</h3>
          </div>
          <form onSubmit={handleCreate} style={{ display: "grid", gap: "1rem" }}>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Full Name</label>
              <input
                style={inputStyle}
                value={createForm.fullname}
                onChange={(e) => setCreateForm((p) => ({ ...p, fullname: e.target.value }))}
                placeholder="Admin name"
                required
              />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Mobile</label>
              <input
                style={inputStyle}
                value={createForm.mobile}
                onChange={(e) => setCreateForm((p) => ({ ...p, mobile: e.target.value }))}
                placeholder="Mobile number"
                required
              />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Email</label>
              <input
                style={inputStyle}
                type="email"
                value={createForm.email}
                onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="admin@example.com"
                required
              />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Password</label>
              <input
                style={inputStyle}
                type="password"
                value={createForm.password}
                onChange={(e) => setCreateForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="StrongPass123"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading.create}
              style={{
                background: "#0f172a",
                border: "none",
                color: "white",
                padding: "0.8rem 1.2rem",
                borderRadius: "0.6rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                cursor: loading.create ? "wait" : "pointer",
              }}
            >
              <UserPlus size={16} /> {loading.create ? "Creating" : "Create Admin"}
            </button>
          </form>
        </section>
      </div>
    </AdminLayout>
  );
}
