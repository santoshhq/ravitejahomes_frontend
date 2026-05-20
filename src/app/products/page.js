"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { ChefHat, Package, CheckCircle2, PauseCircle, ShoppingCart, Building2, AlertTriangle, Search, Plus, SearchX, LogOut, Edit2, Trash2, Loader2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { API_BASE } from "@/lib/apiConfig";

/* ─────────────────────────────────────────────────────────────────
   API — uses the Next.js proxy so no CORS issues
───────────────────────────────────────────────────────────────── */

/* ─────────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────────── */
function formatPrice(p) {
  const n = parseFloat(p);
  return isNaN(n) ? p : `₹${n.toLocaleString("en-IN")}`;
}

function stockBadge(stock) {
  const n = parseInt(stock, 10);
  if (isNaN(n)) return null;
  if (n === 0) return { label: "Out of Stock", color: "#ef4444", bg: "rgba(239,68,68,0.12)" };
  if (n <= 10) return { label: `Low Stock · ${n}`, color: "#f59e0b", bg: "rgba(245,158,11,0.12)" };
  return { label: `In Stock · ${n}`, color: "#22c55e", bg: "rgba(34,197,94,0.12)" };
}

/* ─────────────────────────────────────────────────────────────────
   Product Card
───────────────────────────────────────────────────────────────── */
function ProductCard({ product, onToggleActive, categoryName }) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const images = product.images_url || [];
  const hasImage = images.length > 0 && !imgError;
  const firstPricing = product.pricing?.[0];
  const badge = firstPricing ? stockBadge(firstPricing.stock) : null;

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isToggling) return;
    
    setIsToggling(true);
    const fd = new FormData();
    fd.append("is_active", !product.is_active);
    
    try {
      const res = await fetch(`${API_BASE}/products/update_product/${product.id}`, {
        method: "PUT",
        body: fd
      });
      if (!res.ok) throw new Error("Failed to toggle");
      if (onToggleActive) onToggleActive(product.id, !product.is_active);
    } catch (err) {
      console.error(err);
    } finally {
      setIsToggling(false);
    }
  };

  const handleDeleteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(true);
  };

  const handleCancelDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(false);
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDeleting(true);
    try {
      const res = await fetch(`${API_BASE}/products/delete_product/${product.id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Failed to delete");
      if (onToggleActive) onToggleActive(product.id, null, true); // We'll pass a 3rd arg `isDeleted` back to parent to remove it from state
    } catch (err) {
      console.error(err);
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  if (showConfirm) {
    return (
      <div style={{
        background: "#fef2f2",
        border: "1px solid #fecaca",
        borderRadius: "0.5rem",
        padding: "1.5rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem"
      }}>
        <p style={{ color: "#991b1b", fontWeight: 600, margin: 0 }}>Are you sure you want to delete this product?</p>
        <p style={{ color: "#b91c1c", fontSize: "0.85rem", margin: 0 }}>{product.product_name}</p>
        <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
          <button onClick={handleCancelDelete} style={{
            padding: "0.5rem 1rem", borderRadius: "0.375rem", border: "1px solid #e2e8f0",
            background: "#fff", color: "#64748b", fontWeight: 600, cursor: "pointer"
          }}>
            Cancel
          </button>
          <button onClick={handleConfirmDelete} disabled={isDeleting} style={{
            padding: "0.5rem 1rem", borderRadius: "0.375rem", border: "none",
            background: "#ef4444", color: "#fff", fontWeight: 600, cursor: isDeleting ? "wait" : "pointer",
            opacity: isDeleting ? 0.7 : 1
          }}>
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#ffffff",
        border: `1px solid ${hovered ? "#eab308" : "#f1f5f9"}`,
        borderRadius: "0.75rem",
        padding: "1rem",
        transition: "all 0.2s ease",
        boxShadow: hovered ? "0 4px 12px rgba(0,0,0,0.05)" : "0 1px 2px rgba(0,0,0,0.02)",
        opacity: product.is_active ? 1 : 0.7,
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "80px 2fr 1.2fr 1.5fr 1fr auto", gap: "1.5rem", alignItems: "center" }}>
        {/* 1. Image */}
        <div style={{ width: "80px", height: "80px", borderRadius: "0.5rem", overflow: "hidden", background: "#f8fafc", border: "1px solid #f1f5f9", flexShrink: 0 }}>
          {hasImage ? (
            <img src={images[0]} alt={product.product_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#cbd5e1" }}><ChefHat size={32} /></div>
          )}
        </div>

        {/* 2. Info */}
        <div style={{ minWidth: 0 }}>
          <h3 style={{ margin: "0 0 0.25rem", fontSize: "0.95rem", fontWeight: 700, color: "#0f172a" }}>{product.product_name}</h3>
          <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {product.description || "No description"}
          </p>
        </div>

        {/* 3. Category */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <span style={{ fontSize: "0.7rem", fontWeight: 800, textTransform: "uppercase", color: product.business_type === "wholesale" ? "#7c3aed" : "#ea580c" }}>
            {product.business_type}
          </span>
          <span style={{ fontSize: "0.8rem", color: "#475569", fontWeight: 600 }}>{categoryName || "Uncategorized"}</span>
        </div>

        {/* 4. Pricing (Top 2) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          {product.pricing?.slice(0, 2).map((p, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
              <span style={{ color: "#64748b" }}>{p.weight}</span>
              <span style={{ fontWeight: 700, color: "#0f172a" }}>{formatPrice(p.price)}</span>
            </div>
          ))}
          {product.pricing?.length > 2 && <span style={{ fontSize: "0.65rem", color: "#94a3b8" }}>+{product.pricing.length - 2} more</span>}
        </div>

        {/* 5. Stock */}
        <div>
          {product.pricing?.[0] && (() => {
            const sb = stockBadge(product.pricing[0].stock);
            return (
              <span style={{ 
                padding: "0.25rem 0.6rem", borderRadius: "99px", fontSize: "0.7rem", fontWeight: 700,
                background: sb.bg, color: sb.color, border: `1px solid ${sb.color}20`
              }}>
                {sb.label}
              </span>
            );
          })()}
        </div>

        {/* 6. Action Box */}
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <button
            onClick={handleToggle}
            disabled={isToggling}
            style={{ 
              background: "none", border: "1px solid #e2e8f0", borderRadius: "0.375rem", padding: "0.4rem", 
              cursor: "pointer", color: product.is_active ? "#22c55e" : "#94a3b8" 
            }}
          >
            {product.is_active ? <CheckCircle2 size={16} /> : <PauseCircle size={16} />}
          </button>
          
          <Link
            href={`/?edit=${product.id}`}
            style={{ 
              background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "0.375rem", padding: "0.4rem", 
              color: "#64748b", textDecoration: "none", display: "flex"
            }}
          >
            <Edit2 size={16} />
          </Link>

          <button
            onClick={handleDeleteClick}
            style={{ 
              background: "#fff1f2", border: "1px solid #fecaca", borderRadius: "0.375rem", padding: "0.4rem", 
              cursor: "pointer", color: "#ef4444" 
            }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Skeleton card (loading state)
───────────────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div style={{
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "0.5rem", overflow: "hidden",
      display: "flex", gap: "1rem", padding: "1rem"
    }}>
      <div style={{ width: "100px", height: "100px", background: "rgba(0,0,0,0.05)", animation: "pulse 1.5s ease infinite", borderRadius: "0.25rem" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", flex: 1, justifyContent: "center" }}>
        <div style={{ height: 16, borderRadius: 6, background: "rgba(0,0,0,0.05)", animation: "pulse 1.5s ease infinite", width: "40%" }} />
        <div style={{ height: 12, borderRadius: 6, background: "rgba(0,0,0,0.03)", animation: "pulse 1.5s ease infinite", width: "80%" }} />
        <div style={{ height: 12, borderRadius: 6, background: "rgba(0,0,0,0.03)", animation: "pulse 1.5s ease infinite", width: "60%" }} />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Main Page
───────────────────────────────────────────────────────────────── */
export default function ProductsPage() {
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [search, setSearch]         = useState("");
  const [filterType, setFilterType] = useState("all"); 
  const [filterActive, setFilterActive] = useState("all"); 
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const fetchProducts = async () => {
    const adminId = user?.id || user?._id || user?.admin_id;
    if (!adminId) return;

    try {
      // 1. Fetch Categories first to permit ID -> Name mapping
      const catRes = await fetch(`${API_BASE}/categories/`);
      const catData = await catRes.json();
      setCategories(Array.isArray(catData) ? catData : (catData.data || []));

      // 2. Fetch Products
      const prodRes = await fetch(`${API_BASE}/products/by-admin/${adminId}`);
      const prodData = await prodRes.json();
      
      setProducts(Array.isArray(prodData) ? prodData : (prodData.data ?? []));
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [user]);

  // Helper to map category ID to name
  const getCategoryName = (id) => {
    const cat = categories.find(c => (c.id || c._id) === id);
    return cat ? cat.name : "Uncategorized";
  };

  /* ── toggle active handler ── */
  const handleToggleActive = (id, newActiveStatus, isDeleted = false) => {
    if (isDeleted) {
      setProducts((prev) => prev.filter((p) => p.id !== id && p._id !== id));
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === id || p._id === id ? { ...p, is_active: newActiveStatus } : p))
    );
  };

  /* ── filtered list ── */
  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      p.product_name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.subcategory?.toLowerCase().includes(q);
    const matchType =
      filterType === "all" || p.business_type === filterType;
    const matchActive =
      filterActive === "all" ||
      (filterActive === "active" ? p.is_active : !p.is_active);
    return matchSearch && matchType && matchActive;
  });

  /* ── stats ── */
  const total     = products.length;
  const active    = products.filter((p) => p.is_active).length;
  const retail    = products.filter((p) => p.business_type === "retail").length;
  const wholesale = products.filter((p) => p.business_type === "wholesale").length;

  return (
    <>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .products-grid {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          animation: fadeUp 0.4s ease both;
        }
        .filter-btn {
          padding: 0.4rem 1rem;
          border-radius: 99px;
          border: 1px solid rgba(0,0,0,0.1);
          background: transparent;
          color: #64748b;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s;
          white-space: nowrap;
        }
        .filter-btn.active {
          background: rgba(234,179,8,0.15);
          border-color: rgba(234,179,8,0.45);
          color: #eab308;
        }
        .filter-btn:hover:not(.active) {
          border-color: rgba(0,0,0,0.2);
          color: #475569;
        }
        .search-input {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 0.625rem;
          color: #0f172a;
          font-size: 0.875rem;
          padding: 0.55rem 1rem 0.55rem 2.4rem;
          outline: none;
          width: 100%;
          max-width: 320px;
          transition: border-color 0.2s;
        }
        .search-input:focus {
          border-color: rgba(234,179,8,0.5);
        }
        .stat-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 0.875rem;
          padding: 1rem 1.25rem;
          flex: 1;
          min-width: 110px;
          box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }
      `}</style>
      <AdminLayout
        title="Products"
        subtitle="Manage your inventory and categories"
        headerAction={
          <Link
            href="/"
            style={{
              display: "inline-flex", alignItems: "center", gap: "0.4rem",
              padding: "0.55rem 1.1rem",
              borderRadius: "0.4rem",
              border: "1px solid rgba(234,179,8,0.35)",
              background: "rgba(234,179,8,0.08)",
              color: "#eab308", fontSize: "0.85rem", fontWeight: 600,
              textDecoration: "none",
              transition: "background 0.2s",
            }}
          >
            ＋ Add Product
          </Link>
        }
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>

          {!loading && !error && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.75rem" }}>
              {[
                { label: "Total", value: total, icon: <Package size={16} />, color: "#eab308" },
                { label: "Active", value: active, icon: <CheckCircle2 size={16} />, color: "#22c55e" },
                { label: "Inactive", value: total - active, icon: <PauseCircle size={16} />, color: "#64748b" },
                { label: "Retail", value: retail, icon: <ShoppingCart size={16} />, color: "#eab308" },
                { label: "Wholesale", value: wholesale, icon: <Building2 size={16} />, color: "#a78bfa" },
              ].map((s) => (
                <div key={s.label} className="stat-card">
                  <div style={{ fontSize: "0.7rem", color: "#475569", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.3rem" }}>
                    {s.icon} {s.label}
                  </div>
                  <div style={{ fontSize: "1.6rem", fontWeight: 800, color: s.color, lineHeight: 1 }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && (
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
              <div style={{ position: "relative", flex: "1 1 220px" }}>
                <span style={{
                  position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)",
                  color: "#94a3b8", display: "flex"
                }}><Search size={16} /></span>
                <input
                  className="search-input"
                  placeholder="Search products…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ background: "#ffffff", borderColor: "#e2e8f0", color: "#0f172a" }}
                />
              </div>

              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {["all", "retail", "wholesale"].map((t) => (
                  <button
                    key={t}
                    className={`filter-btn${filterType === t ? " active" : ""}`}
                    onClick={() => setFilterType(t)}
                  >
                    {t === "all" ? "All Types" : t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {["all", "active", "inactive"].map((s) => (
                  <button
                    key={s}
                    className={`filter-btn${filterActive === s ? " active" : ""}`}
                    onClick={() => setFilterActive(s)}
                  >
                    {s === "all" ? "All Status" : s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && (
            <div className="products-grid">
              {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {error && (
            <div style={{
              padding: "2.5rem", textAlign: "center",
              background: "rgba(239,68,68,0.06)",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: "1rem",
            }}>
              <div style={{ color: "#ef4444", display: "flex", justifyContent: "center", marginBottom: "0.75rem" }}><AlertTriangle size={48} /></div>
              <p style={{ color: "#ef4444", fontWeight: 600, marginBottom: "0.4rem" }}>Failed to load products</p>
              <p style={{ color: "#64748b", fontSize: "0.85rem" }}>{error}</p>
              <button
                onClick={() => window.location.reload()}
                style={{
                  marginTop: "1rem", padding: "0.5rem 1.2rem",
                  borderRadius: "0.5rem", border: "1px solid rgba(239,68,68,0.3)",
                  background: "rgba(239,68,68,0.1)", color: "#f87171",
                  cursor: "pointer", fontSize: "0.82rem", fontWeight: 600,
                }}
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
              <div style={{ color: "#94a3b8", display: "flex", justifyContent: "center", marginBottom: "1rem" }}><SearchX size={48} strokeWidth={1} /></div>
              <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                {products.length === 0
                  ? "No products yet. Add your first product!"
                  : "No products match your filters."}
              </p>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="products-grid">
              {filtered.map((p) => (
                <ProductCard 
                  key={p.id} 
                  product={p} 
                  onToggleActive={handleToggleActive} 
                  categoryName={getCategoryName(p.category_id)}
                />
              ))}
            </div>
          )}
        </div>
      </AdminLayout>
    </>
  );
}
