"use client";

import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useAuthStore } from "@/store/authStore";
import { API_BASE } from "@/lib/apiConfig";
import { Ticket, Trash2, Edit2, Plus } from "lucide-react";

const inputStyle = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "0.5rem",
  fontSize: "0.9rem",
  outline: "none",
};

export default function CouponsPage() {
  const { token, getAdminId } = useAuthStore();
  const adminId = getAdminId();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    couponcode: "",
    coupon_type: "percentage",
    value: "",
    maximum_discount: "",
    minimum_bill: "",
    is_active: true,
    expire_date: "",
  });

  const loadCoupons = async () => {
    if (!adminId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/coupons/by-admin?admin_id=${adminId}`);
      const data = await res.json();
      setCoupons(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setStatus({ type: "error", msg: "Failed to load coupons" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, [adminId]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      couponcode: "",
      coupon_type: "percentage",
      value: "",
      maximum_discount: "",
      minimum_bill: "",
      is_active: true,
      expire_date: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!adminId) {
      setStatus({ type: "error", msg: "Admin id missing. Please log in again." });
      return;
    }

    const fd = new FormData();
    fd.append("couponcode", form.couponcode);
    fd.append("coupon_type", form.coupon_type);
    fd.append("value", form.value);
    if (form.maximum_discount) fd.append("maximum_discount", form.maximum_discount);
    if (form.minimum_bill) fd.append("minimum_bill", form.minimum_bill);
    fd.append("is_active", form.is_active ? "true" : "false");
    if (form.expire_date) fd.append("expire_date", form.expire_date);
    fd.append("admin_id", adminId);

    try {
      const res = await fetch(
        editingId ? `${API_BASE}/coupons/${editingId}` : `${API_BASE}/coupons/`,
        {
          method: editingId ? "PUT" : "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: fd,
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to save coupon");
      setStatus({ type: "success", msg: "Coupon saved." });
      resetForm();
      loadCoupons();
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Save failed" });
    }
  };

  const handleEdit = (coupon) => {
    setEditingId(coupon.id || coupon._id);
    setForm({
      couponcode: coupon.couponcode || "",
      coupon_type: coupon.coupon_type || "percentage",
      value: coupon.value || "",
      maximum_discount: coupon.maximum_discount || "",
      minimum_bill: coupon.minimum_bill || "",
      is_active: coupon.is_active ?? true,
      expire_date: coupon.expire_date || "",
    });
  };

  const handleDelete = async (id) => {
    if (!adminId || !confirm("Delete this coupon?")) return;
    try {
      const res = await fetch(`${API_BASE}/coupons/${id}?admin_id=${adminId}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to delete coupon");
      loadCoupons();
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Delete failed" });
    }
  };

  return (
    <AdminLayout
      title="Coupons"
      subtitle="Create, update, and manage discount coupons"
      headerAction={
        <button
          onClick={resetForm}
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "0.5rem",
            padding: "0.55rem 1rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          New Coupon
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

        <form onSubmit={handleSubmit} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <Ticket size={18} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>{editingId ? "Edit Coupon" : "Create Coupon"}</h3>
          </div>
          <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Code</label>
              <input style={inputStyle} value={form.couponcode} onChange={(e) => setForm((p) => ({ ...p, couponcode: e.target.value }))} required />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Type</label>
              <select style={inputStyle} value={form.coupon_type} onChange={(e) => setForm((p) => ({ ...p, coupon_type: e.target.value }))}>
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Value</label>
              <input style={inputStyle} type="number" value={form.value} onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))} required />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Max Discount</label>
              <input style={inputStyle} type="number" value={form.maximum_discount} onChange={(e) => setForm((p) => ({ ...p, maximum_discount: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Minimum Bill</label>
              <input style={inputStyle} type="number" value={form.minimum_bill} onChange={(e) => setForm((p) => ({ ...p, minimum_bill: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>Expire Date</label>
              <input style={inputStyle} type="date" value={form.expire_date} onChange={(e) => setForm((p) => ({ ...p, expire_date: e.target.value }))} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))} />
              <span style={{ fontSize: "0.85rem", color: "#475569" }}>Active</span>
            </div>
          </div>
          <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem" }}>
            <button type="submit" style={{ background: "#eab308", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <Plus size={16} /> {editingId ? "Update" : "Create"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} style={{ background: "#fff", border: "1px solid #e2e8f0", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 600 }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Active Coupons</h3>
          {loading ? (
            <p style={{ color: "#94a3b8" }}>Loading coupons...</p>
          ) : coupons.length === 0 ? (
            <p style={{ color: "#94a3b8" }}>No coupons found.</p>
          ) : (
            <div style={{ marginTop: "1rem", display: "grid", gap: "0.75rem" }}>
              {coupons.map((c) => (
                <div key={c.id || c._id} style={{ border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>{c.couponcode}</div>
                    <div style={{ color: "#64748b", fontSize: "0.85rem" }}>
                      {c.coupon_type} · {c.value} · {c.is_active ? "Active" : "Inactive"}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button onClick={() => handleEdit(c)} style={{ border: "1px solid #e2e8f0", background: "#fff", padding: "0.4rem 0.6rem", borderRadius: "0.5rem" }}>
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(c.id || c._id)} style={{ border: "1px solid #fecaca", background: "#fff1f2", padding: "0.4rem 0.6rem", borderRadius: "0.5rem", color: "#ef4444" }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
