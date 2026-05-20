"use client";

import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { API_BASE } from "@/lib/apiConfig";
import { ClipboardList, Search } from "lucide-react";

const inputStyle = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "0.5rem",
  fontSize: "0.9rem",
  outline: "none",
};

export default function GuestOrdersPage() {
  const [guestId, setGuestId] = useState("");
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchGuestOrders = async () => {
    if (!guestId) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch(`${API_BASE}/orders/guest/${guestId}`);
      const data = await res.json();
      setOrders(data.data || []);
    } catch (err) {
      setStatus({ type: "error", msg: "Failed to load guest orders" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Guest Orders" subtitle="Lookup orders by guest id">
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
            <ClipboardList size={18} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Search Guest Orders</h3>
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <input style={inputStyle} placeholder="guest-uuid-123" value={guestId} onChange={(e) => setGuestId(e.target.value)} />
            <button onClick={fetchGuestOrders} style={{ background: "#0f172a", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <Search size={16} /> {loading ? "Loading" : "Find"}
            </button>
          </div>
        </section>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Results</h3>
          {loading ? (
            <p style={{ color: "#94a3b8" }}>Loading...</p>
          ) : orders.length === 0 ? (
            <p style={{ color: "#94a3b8" }}>No orders found.</p>
          ) : (
            <div style={{ marginTop: "1rem", display: "grid", gap: "0.75rem" }}>
              {orders.map((o) => (
                <div key={o.id || o._id} style={{ border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1rem" }}>
                  <div style={{ fontWeight: 700 }}>Order #{(o.custom_order_id || o.id || "").toString()}</div>
                  <div style={{ color: "#64748b", fontSize: "0.85rem" }}>Grand Total: ₹{o.grand_total}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
