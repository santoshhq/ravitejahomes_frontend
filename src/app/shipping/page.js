"use client";

import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useAuthStore } from "@/store/authStore";
import { API_BASE } from "@/lib/apiConfig";
import { Truck, Plus, RefreshCw } from "lucide-react";

const inputStyle = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "0.5rem",
  fontSize: "0.9rem",
  outline: "none",
};

export default function ShippingPage() {
  const { token, getAdminId } = useAuthStore();
  const adminId = getAdminId();
  const [rules, setRules] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const [country, setCountry] = useState("");
  const [stateName, setStateName] = useState("");
  const [zone, setZone] = useState({ start_zipcode: "", end_zipcode: "", charge_per_kg: "", free_delivery_min_order_value: "" });

  const [addStateCountry, setAddStateCountry] = useState("");
  const [addStateName, setAddStateName] = useState("");
  const [addStateZone, setAddStateZone] = useState({ start_zipcode: "", end_zipcode: "", charge_per_kg: "", free_delivery_min_order_value: "" });

  const [addZoneCountry, setAddZoneCountry] = useState("");
  const [addZoneState, setAddZoneState] = useState("");
  const [addZone, setAddZone] = useState({ start_zipcode: "", end_zipcode: "", charge_per_kg: "", free_delivery_min_order_value: "" });

  const loadRules = async () => {
    if (!adminId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/shipping/admin/${adminId}/rules`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setRules(data);
    } catch (err) {
      setStatus({ type: "error", msg: "Failed to load shipping rules" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRules();
  }, [adminId]);

  const handleCreateRules = async (e) => {
    e.preventDefault();
    if (!adminId) return;
    setLoading(true);
    setStatus(null);
    try {
      const payload = {
        country,
        states: [
          {
            state_name: stateName,
            zones: [
              {
                start_zipcode: Number(zone.start_zipcode),
                end_zipcode: Number(zone.end_zipcode),
                charge_per_kg: Number(zone.charge_per_kg),
                free_delivery_min_order_value: Number(zone.free_delivery_min_order_value),
              },
            ],
          },
        ],
      };

      const res = await fetch(`${API_BASE}/shipping/admin/${adminId}/rules`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to create rules");
      setStatus({ type: "success", msg: "Shipping rules created." });
      setCountry("");
      setStateName("");
      setZone({ start_zipcode: "", end_zipcode: "", charge_per_kg: "", free_delivery_min_order_value: "" });
      loadRules();
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Create failed" });
    } finally {
      setLoading(false);
    }
  };

  const handleAddState = async (e) => {
    e.preventDefault();
    if (!adminId) return;
    setLoading(true);
    try {
      const payload = {
        country: addStateCountry,
        state: {
          state_name: addStateName,
          zones: [
            {
              start_zipcode: Number(addStateZone.start_zipcode),
              end_zipcode: Number(addStateZone.end_zipcode),
              charge_per_kg: Number(addStateZone.charge_per_kg),
              free_delivery_min_order_value: Number(addStateZone.free_delivery_min_order_value),
            },
          ],
        },
      };
      const res = await fetch(`${API_BASE}/shipping/admin/${adminId}/add-state`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to add state");
      setStatus({ type: "success", msg: "State added." });
      setAddStateCountry("");
      setAddStateName("");
      setAddStateZone({ start_zipcode: "", end_zipcode: "", charge_per_kg: "", free_delivery_min_order_value: "" });
      loadRules();
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Add state failed" });
    } finally {
      setLoading(false);
    }
  };

  const handleAddZone = async (e) => {
    e.preventDefault();
    if (!adminId) return;
    setLoading(true);
    try {
      const payload = {
        country: addZoneCountry,
        state_name: addZoneState,
        zone: {
          start_zipcode: Number(addZone.start_zipcode),
          end_zipcode: Number(addZone.end_zipcode),
          charge_per_kg: Number(addZone.charge_per_kg),
          free_delivery_min_order_value: Number(addZone.free_delivery_min_order_value),
        },
      };
      const res = await fetch(`${API_BASE}/shipping/admin/${adminId}/add-zone`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to add zone");
      setStatus({ type: "success", msg: "Zone added." });
      setAddZoneCountry("");
      setAddZoneState("");
      setAddZone({ start_zipcode: "", end_zipcode: "", charge_per_kg: "", free_delivery_min_order_value: "" });
      loadRules();
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Add zone failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout
      title="Shipping Rules"
      subtitle="Manage country, state, and zone shipping charges"
      headerAction={
        <button
          onClick={loadRules}
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "0.5rem",
            padding: "0.55rem 1rem",
            fontWeight: 600,
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <RefreshCw size={16} /> Refresh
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

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <Truck size={18} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Create New Country Rules</h3>
          </div>
          <form onSubmit={handleCreateRules} style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <input style={inputStyle} placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} required />
            <input style={inputStyle} placeholder="State" value={stateName} onChange={(e) => setStateName(e.target.value)} required />
            <input style={inputStyle} placeholder="Start Zip" value={zone.start_zipcode} onChange={(e) => setZone((p) => ({ ...p, start_zipcode: e.target.value }))} required />
            <input style={inputStyle} placeholder="End Zip" value={zone.end_zipcode} onChange={(e) => setZone((p) => ({ ...p, end_zipcode: e.target.value }))} required />
            <input style={inputStyle} placeholder="Charge Per Kg" value={zone.charge_per_kg} onChange={(e) => setZone((p) => ({ ...p, charge_per_kg: e.target.value }))} required />
            <input style={inputStyle} placeholder="Free Delivery Min" value={zone.free_delivery_min_order_value} onChange={(e) => setZone((p) => ({ ...p, free_delivery_min_order_value: e.target.value }))} required />
            <button type="submit" style={{ background: "#eab308", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <Plus size={16} /> Create Rules
            </button>
          </form>
        </section>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Add State</h3>
          <form onSubmit={handleAddState} style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", marginTop: "1rem" }}>
            <input style={inputStyle} placeholder="Country" value={addStateCountry} onChange={(e) => setAddStateCountry(e.target.value)} required />
            <input style={inputStyle} placeholder="State Name" value={addStateName} onChange={(e) => setAddStateName(e.target.value)} required />
            <input style={inputStyle} placeholder="Start Zip" value={addStateZone.start_zipcode} onChange={(e) => setAddStateZone((p) => ({ ...p, start_zipcode: e.target.value }))} required />
            <input style={inputStyle} placeholder="End Zip" value={addStateZone.end_zipcode} onChange={(e) => setAddStateZone((p) => ({ ...p, end_zipcode: e.target.value }))} required />
            <input style={inputStyle} placeholder="Charge Per Kg" value={addStateZone.charge_per_kg} onChange={(e) => setAddStateZone((p) => ({ ...p, charge_per_kg: e.target.value }))} required />
            <input style={inputStyle} placeholder="Free Delivery Min" value={addStateZone.free_delivery_min_order_value} onChange={(e) => setAddStateZone((p) => ({ ...p, free_delivery_min_order_value: e.target.value }))} required />
            <button type="submit" style={{ background: "#0f172a", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>Add State</button>
          </form>
        </section>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Add Zone</h3>
          <form onSubmit={handleAddZone} style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", marginTop: "1rem" }}>
            <input style={inputStyle} placeholder="Country" value={addZoneCountry} onChange={(e) => setAddZoneCountry(e.target.value)} required />
            <input style={inputStyle} placeholder="State Name" value={addZoneState} onChange={(e) => setAddZoneState(e.target.value)} required />
            <input style={inputStyle} placeholder="Start Zip" value={addZone.start_zipcode} onChange={(e) => setAddZone((p) => ({ ...p, start_zipcode: e.target.value }))} required />
            <input style={inputStyle} placeholder="End Zip" value={addZone.end_zipcode} onChange={(e) => setAddZone((p) => ({ ...p, end_zipcode: e.target.value }))} required />
            <input style={inputStyle} placeholder="Charge Per Kg" value={addZone.charge_per_kg} onChange={(e) => setAddZone((p) => ({ ...p, charge_per_kg: e.target.value }))} required />
            <input style={inputStyle} placeholder="Free Delivery Min" value={addZone.free_delivery_min_order_value} onChange={(e) => setAddZone((p) => ({ ...p, free_delivery_min_order_value: e.target.value }))} required />
            <button type="submit" style={{ background: "#0f172a", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>Add Zone</button>
          </form>
        </section>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Current Rules</h3>
          {loading ? (
            <p style={{ color: "#94a3b8" }}>Loading...</p>
          ) : rules ? (
            <pre style={{ background: "#0f172a", color: "#e2e8f0", padding: "1rem", borderRadius: "0.75rem", overflowX: "auto", fontSize: "0.8rem" }}>
{JSON.stringify(rules, null, 2)}
            </pre>
          ) : (
            <p style={{ color: "#94a3b8" }}>No rules found.</p>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
