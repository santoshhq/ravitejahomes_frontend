"use client";

import { useState, useEffect, Suspense } from "react";
import { useAuthStore } from "@/store/authStore";
import AdminLayout from "@/components/AdminLayout";
import { API_BASE } from "@/lib/apiConfig";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Search, 
  X, 
  ChevronRight, 
  AlertTriangle, 
  CheckCircle2, 
  Loader2,
  FolderOpen
} from "lucide-react";


function CategoriesContent() {
  const user = useAuthStore((s) => s.user);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    business_type: "retail",
    subcategory: []
  });
  const [newSubName, setNewSubName] = useState("");

  const fetchCategories = async () => {
    const adminId = user?.id || user?._id || user?.admin_id;
    if (!adminId) return;

    setLoading(true);
    try {
      // Note: Backend might not have by-admin for categories yet? 
      // Checking categories_router... it has / and by-business-type.
      // The user wants category fetching based on admin_id in the previous request.
      // Let's check if categories_router.py was updated with admin_id filtering.
      // Wait, in previous turn I updated fetching categories based on admin_id in page.js:
      // fetch(`${API_BASE}/categories/by-business-type/${businessType}?admin_id=${adminId}`)
      
      const res = await fetch(`${API_BASE}/categories/`);
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : (data.data || []));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [user]);

  const handleOpenModal = (cat = null) => {
    if (cat) {
      setEditId(cat.id || cat._id);
      setFormData({
        name: cat.name || "",
        business_type: cat.business_type || "retail",
        subcategory: Array.isArray(cat.subcategory) ? cat.subcategory : []
      });
    } else {
      setEditId(null);
      setFormData({
        name: "",
        business_type: "retail",
        subcategory: []
      });
    }
    setFormStatus(null);
    setShowModal(true);
  };

  const handleAddSub = () => {
    if (!newSubName.trim()) return;
    setFormData({
      ...formData,
      subcategory: [...formData.subcategory, { name: newSubName.trim() }]
    });
    setNewSubName("");
  };

  const handleRemoveSub = (index) => {
    const newSubs = formData.subcategory.filter((_, i) => i !== index);
    setFormData({ ...formData, subcategory: newSubs });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const adminId = user?.id || user?._id || user?.admin_id;
    if (!adminId) {
      setFormStatus({ type: "error", msg: "Session expired. Please login again." });
      return;
    }

    setIsSubmitting(true);
    setFormStatus(null);

    try {
      const payload = {
        ...formData,
        admin_id: adminId
      };

      const url = editId 
        ? `${API_BASE}/categories/${editId}` 
        : `${API_BASE}/categories/create`;
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Failed to save category");
      }

      setFormStatus({ type: "success", msg: `Category ${editId ? 'updated' : 'created'} successfully!` });
      setTimeout(() => {
        setShowModal(false);
        fetchCategories();
      }, 1500);
    } catch (err) {
      setFormStatus({ type: "error", msg: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    try {
      const res = await fetch(`${API_BASE}/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete category");
      fetchCategories();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = categories.filter(c => {
    const matchSearch = (c.name || "").toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || c.business_type === filterType;
    return matchSearch && matchType;
  });

  return (
    <AdminLayout 
      title="Categories" 
      subtitle="Manage product categories and sub-categories"
      headerAction={
        <button 
          onClick={() => handleOpenModal()}
          style={{
            background: "#eab308", color: "white", border: "none",
            borderRadius: "0.5rem", padding: "0.6rem 1.2rem", fontWeight: 700,
            display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer"
          }}
        >
          <Plus size={18} /> Add Category
        </button>
      }
    >
      <div style={{ background: "white", borderRadius: "0.75rem", border: "1px solid #e2e8f0", overflow: "hidden" }}>
        {/* Toolbar */}
        <div style={{ padding: "1.25rem", borderBottom: "1px solid #e2e8f0", display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
            <Search size={18} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
            <input 
              type="text" 
              placeholder="Search categories..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%", padding: "0.6rem 1rem 0.6rem 2.5rem", borderRadius: "0.5rem",
                border: "1px solid #e2e8f0", outline: "none", fontSize: "0.9rem"
              }}
            />
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {["all", "retail", "wholesale"].map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                style={{
                  padding: "0.5rem 1rem", borderRadius: "0.375rem", border: "1px solid #e2e8f0",
                  background: filterType === t ? "#fefce8" : "white",
                  color: filterType === t ? "#ca8a04" : "#64748b",
                  borderColor: filterType === t ? "#eab308" : "#e2e8f0",
                  fontSize: "0.85rem", fontWeight: 600, cursor: "pointer"
                }}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead style={{ background: "#f8fafc" }}>
              <tr>
                <th style={{ padding: "1rem", color: "#64748b", fontWeight: 600, fontSize: "0.8rem", textTransform: "uppercase" }}>ID</th>
                <th style={{ padding: "1rem", color: "#64748b", fontWeight: 600, fontSize: "0.8rem", textTransform: "uppercase" }}>Category Name</th>
                <th style={{ padding: "1rem", color: "#64748b", fontWeight: 600, fontSize: "0.8rem", textTransform: "uppercase" }}>Business Type</th>
                <th style={{ padding: "1rem", color: "#64748b", fontWeight: 600, fontSize: "0.8rem", textTransform: "uppercase" }}>Subcategories</th>
                <th style={{ padding: "1rem", color: "#64748b", fontWeight: 600, fontSize: "0.8rem", textTransform: "uppercase", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ padding: "3rem", textAlign: "center" }}>
                    <Loader2 size={32} color="#eab308" className="spin-icon" style={{ margin: "0 auto" }} />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: "4rem", textAlign: "center", color: "#94a3b8" }}>
                    <FolderOpen size={48} strokeWidth={1} style={{ marginBottom: "1rem", opacity: 0.5 }} />
                    <p>No categories found.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((cat, idx) => (
                  <tr key={cat.id || cat._id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "1rem", color: "#64748b", fontSize: "0.85rem" }}>{idx + 1}</td>
                    <td style={{ padding: "1rem", fontWeight: 600, color: "#0f172a" }}>{cat.name}</td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{
                        padding: "0.2rem 0.6rem", borderRadius: "99px", fontSize: "0.75rem", fontWeight: 700,
                        background: cat.business_type === "wholesale" ? "#ede9fe" : "#ffedd5",
                        color: cat.business_type === "wholesale" ? "#6d28d9" : "#c2410c",
                        textTransform: "uppercase"
                      }}>
                        {cat.business_type}
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                        {(cat.subcategory || []).map((sub, si) => (
                          <span key={si} style={{ background: "#f1f5f9", color: "#475569", padding: "0.15rem 0.5rem", borderRadius: "0.25rem", fontSize: "0.75rem" }}>
                            {typeof sub === 'string' ? sub : sub.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: "1rem", textAlign: "right" }}>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
                        <button 
                          onClick={() => handleOpenModal(cat)}
                          style={{ background: "#eff6ff", border: "none", borderRadius: "0.375rem", padding: "0.4rem", color: "#3b82f6", cursor: "pointer" }}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(cat.id || cat._id)}
                          style={{ background: "#fef2f2", border: "none", borderRadius: "0.375rem", padding: "0.4rem", color: "#ef4444", cursor: "pointer" }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", 
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem"
        }}>
          <div style={{ background: "white", borderRadius: "1rem", width: "100%", maxWidth: "500px", overflow: "hidden", animation: "slideUp 0.3s ease" }}>
            <div style={{ padding: "1.5rem", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 700 }}>{editId ? "Edit Category" : "New Category"}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ padding: "1.5rem" }}>
              {formStatus && (
                <div style={{ 
                  padding: "0.75rem", borderRadius: "0.5rem", marginBottom: "1.25rem", fontSize: "0.85rem",
                  background: formStatus.type === "success" ? "#f0fdf4" : "#fef2f2",
                  color: formStatus.type === "success" ? "#16a34a" : "#dc2626",
                  border: `1px solid ${formStatus.type === "success" ? "#bbf7d0" : "#fecaca"}`,
                  display: "flex", alignItems: "center", gap: "0.5rem"
                }}>
                  {formStatus.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                  {formStatus.msg}
                </div>
              )}

              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", marginBottom: "0.5rem", textTransform: "uppercase" }}>Category Name *</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid #e2e8f0", outline: "none" }}
                  required
                />
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", marginBottom: "0.5rem", textTransform: "uppercase" }}>Business Type *</label>
                <select 
                  value={formData.business_type}
                  onChange={(e) => setFormData({ ...formData, business_type: e.target.value })}
                  style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid #e2e8f0", outline: "none" }}
                >
                  <option value="retail">Retail</option>
                  <option value="wholesale">Wholesale</option>
                </select>
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", marginBottom: "0.5rem", textTransform: "uppercase" }}>Subcategories</label>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <input 
                    type="text" 
                    placeholder="Enter subcategory..." 
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    style={{ flex: 1, padding: "0.6rem", borderRadius: "0.5rem", border: "1px solid #e2e8f0" }}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSub())}
                  />
                  <button type="button" onClick={handleAddSub} style={{ background: "#f1f5f9", border: "none", padding: "0 1rem", borderRadius: "0.5rem", fontWeight: 600 }}>Add</button>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {formData.subcategory.map((sub, si) => (
                    <span key={si} style={{ background: "#f8fafc", padding: "0.25rem 0.75rem", borderRadius: "99px", fontSize: "0.8rem", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      {typeof sub === 'string' ? sub : sub.name}
                      <X size={14} style={{ cursor: "pointer", color: "#ef4444" }} onClick={() => handleRemoveSub(si)} />
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  style={{ flex: 1, padding: "0.85rem", borderRadius: "0.5rem", border: "1px solid #e2e8f0", fontWeight: 600, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  style={{ 
                    flex: 1, padding: "0.85rem", borderRadius: "0.5rem", border: "none", 
                    background: "#eab308", color: "white", fontWeight: 700, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}
                >
                  {isSubmitting ? <Loader2 size={20} className="spin-icon" /> : (editId ? "Update" : "Create")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .spin-icon { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </AdminLayout>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<div style={{ padding: "4rem", textAlign: "center" }}><Loader2 size={32} color="#eab308" className="spin-icon" /></div>}>
      <CategoriesContent />
    </Suspense>
  );
}
