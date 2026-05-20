"use client";

import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { API_BASE } from "@/lib/apiConfig";
import { Star, Trash2, Edit2, UploadCloud, Search } from "lucide-react";

const inputStyle = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "0.5rem",
  fontSize: "0.9rem",
  outline: "none",
};

export default function ReviewsPage() {
  const [productId, setProductId] = useState("");
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [createForm, setCreateForm] = useState({
    product_id: "",
    rating: "",
    review_title: "",
    review_content: "",
    display_name: "",
    email_address: "",
    mobile_number: "",
    is_active: true,
  });
  const [createFiles, setCreateFiles] = useState([]);
  const [updateForm, setUpdateForm] = useState({
    review_id: "",
    rating: "",
    review_title: "",
    review_content: "",
    display_name: "",
    email_address: "",
    mobile_number: "",
    is_active: true,
  });
  const [updateFiles, setUpdateFiles] = useState([]);

  const fetchReviews = async () => {
    if (!productId) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch(`${API_BASE}/reviews/product/${productId}?is_active=true`);
      const data = await res.json();
      setReviews(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setStatus({ type: "error", msg: "Failed to load reviews" });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(createForm).forEach(([k, v]) => fd.append(k, v));
    createFiles.forEach((f) => fd.append("files", f));

    try {
      const res = await fetch(`${API_BASE}/reviews/create_review`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to create review");
      setStatus({ type: "success", msg: "Review created." });
      setCreateForm({ product_id: "", rating: "", review_title: "", review_content: "", display_name: "", email_address: "", mobile_number: "", is_active: true });
      setCreateFiles([]);
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Create failed" });
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!updateForm.review_id) return;

    const fd = new FormData();
    Object.entries(updateForm).forEach(([k, v]) => {
      if (k === "review_id") return;
      if (v !== "") fd.append(k, v);
    });
    updateFiles.forEach((f) => fd.append("files", f));

    try {
      const res = await fetch(`${API_BASE}/reviews/update_review/${updateForm.review_id}`, {
        method: "PUT",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to update review");
      setStatus({ type: "success", msg: "Review updated." });
      setUpdateForm({ review_id: "", rating: "", review_title: "", review_content: "", display_name: "", email_address: "", mobile_number: "", is_active: true });
      setUpdateFiles([]);
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Update failed" });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this review?")) return;
    try {
      const res = await fetch(`${API_BASE}/reviews/delete_review/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete review");
      fetchReviews();
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Delete failed" });
    }
  };

  const handleDeleteByProduct = async () => {
    if (!productId || !confirm("Delete all reviews for this product?")) return;
    try {
      const res = await fetch(`${API_BASE}/reviews/delete_by_product/${productId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete reviews" );
      setReviews([]);
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Delete failed" });
    }
  };

  return (
    <AdminLayout title="Reviews" subtitle="Create, update, and manage product reviews">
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
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Search size={18} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Fetch Reviews by Product</h3>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
            <input style={inputStyle} placeholder="Product ID" value={productId} onChange={(e) => setProductId(e.target.value)} />
            <button onClick={fetchReviews} style={{ background: "#0f172a", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>
              Load
            </button>
            <button onClick={handleDeleteByProduct} style={{ background: "#fff1f2", color: "#ef4444", border: "1px solid #fecaca", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>
              Delete All
            </button>
          </div>
          {loading ? (
            <p style={{ color: "#94a3b8", marginTop: "1rem" }}>Loading reviews...</p>
          ) : reviews.length > 0 ? (
            <div style={{ marginTop: "1rem", display: "grid", gap: "0.75rem" }}>
              {reviews.map((r) => (
                <div key={r.id || r._id} style={{ border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.review_title || "Review"}</div>
                    <div style={{ color: "#64748b", fontSize: "0.85rem" }}>{r.display_name} · {r.rating} stars</div>
                  </div>
                  <button onClick={() => handleDelete(r.id || r._id)} style={{ background: "#fff1f2", color: "#ef4444", border: "1px solid #fecaca", padding: "0.4rem 0.6rem", borderRadius: "0.5rem" }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#94a3b8", marginTop: "1rem" }}>No reviews loaded.</p>
          )}
        </section>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Star size={18} color="#eab308" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Create Review</h3>
          </div>
          <form onSubmit={handleCreate} style={{ display: "grid", gap: "1rem", marginTop: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <input style={inputStyle} placeholder="Product ID" value={createForm.product_id} onChange={(e) => setCreateForm((p) => ({ ...p, product_id: e.target.value }))} required />
            <input style={inputStyle} type="number" placeholder="Rating" value={createForm.rating} onChange={(e) => setCreateForm((p) => ({ ...p, rating: e.target.value }))} required />
            <input style={inputStyle} placeholder="Title" value={createForm.review_title} onChange={(e) => setCreateForm((p) => ({ ...p, review_title: e.target.value }))} required />
            <input style={inputStyle} placeholder="Content" value={createForm.review_content} onChange={(e) => setCreateForm((p) => ({ ...p, review_content: e.target.value }))} required />
            <input style={inputStyle} placeholder="Display Name" value={createForm.display_name} onChange={(e) => setCreateForm((p) => ({ ...p, display_name: e.target.value }))} required />
            <input style={inputStyle} placeholder="Email" value={createForm.email_address} onChange={(e) => setCreateForm((p) => ({ ...p, email_address: e.target.value }))} required />
            <input style={inputStyle} placeholder="Mobile" value={createForm.mobile_number} onChange={(e) => setCreateForm((p) => ({ ...p, mobile_number: e.target.value }))} required />
            <label style={{ fontSize: "0.85rem", color: "#64748b" }}>
              Images
              <input type="file" multiple onChange={(e) => setCreateFiles(Array.from(e.target.files))} />
            </label>
            <button type="submit" style={{ background: "#eab308", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <UploadCloud size={16} /> Submit Review
            </button>
          </form>
        </section>

        <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "0.75rem", padding: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Edit2 size={18} color="#0f172a" />
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>Update Review</h3>
          </div>
          <form onSubmit={handleUpdate} style={{ display: "grid", gap: "1rem", marginTop: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <input style={inputStyle} placeholder="Review ID" value={updateForm.review_id} onChange={(e) => setUpdateForm((p) => ({ ...p, review_id: e.target.value }))} required />
            <input style={inputStyle} type="number" placeholder="Rating" value={updateForm.rating} onChange={(e) => setUpdateForm((p) => ({ ...p, rating: e.target.value }))} />
            <input style={inputStyle} placeholder="Title" value={updateForm.review_title} onChange={(e) => setUpdateForm((p) => ({ ...p, review_title: e.target.value }))} />
            <input style={inputStyle} placeholder="Content" value={updateForm.review_content} onChange={(e) => setUpdateForm((p) => ({ ...p, review_content: e.target.value }))} />
            <input style={inputStyle} placeholder="Display Name" value={updateForm.display_name} onChange={(e) => setUpdateForm((p) => ({ ...p, display_name: e.target.value }))} />
            <input style={inputStyle} placeholder="Email" value={updateForm.email_address} onChange={(e) => setUpdateForm((p) => ({ ...p, email_address: e.target.value }))} />
            <input style={inputStyle} placeholder="Mobile" value={updateForm.mobile_number} onChange={(e) => setUpdateForm((p) => ({ ...p, mobile_number: e.target.value }))} />
            <label style={{ fontSize: "0.85rem", color: "#64748b" }}>
              Images
              <input type="file" multiple onChange={(e) => setUpdateFiles(Array.from(e.target.files))} />
            </label>
            <button type="submit" style={{ background: "#0f172a", color: "white", border: "none", padding: "0.7rem 1.2rem", borderRadius: "0.6rem", fontWeight: 700 }}>Update Review</button>
          </form>
        </section>
      </div>
    </AdminLayout>
  );
}
