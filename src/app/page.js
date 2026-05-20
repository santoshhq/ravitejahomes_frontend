"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { ChefHat, Package, Plus, Trash2, LogOut, Upload, FileText, FolderTree, Banknote, Image as ImageIcon, Zap, GripVertical, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { API_BASE } from "@/lib/apiConfig";

/* ─────────────────────────────────────────────────────────────────
   API — uses the Next.js proxy so no CORS issues
───────────────────────────────────────────────────────────────── */

/* ─────────────────────────────────────────────────────────────────
   Components
───────────────────────────────────────────────────────────────── */
function Spinner() {
  return (
    <svg className="spin-icon" style={{ width: 18, height: 18, marginRight: 8 }} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="30 40" strokeLinecap="round" />
    </svg>
  );
}

function Section({ title, icon, children }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.25rem", borderBottom: "2px solid #f1f5f9", paddingBottom: "0.75rem" }}>
        <span style={{ fontSize: "1rem", color: "#64748b" }}>{icon}</span>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0f172a", margin: 0 }}>
          {title}
        </h2>
      </div>
      <div style={{ paddingLeft: "0.25rem" }}>
        {children}
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  background: "#ffffff",
  border: "1px solid #94a3b8",
  borderRadius: "0.25rem",
  color: "#0f172a",
  fontSize: "0.9rem",
  outline: "none",
  transition: "border-color 0.2s, box-shadow 0.2s",
  appearance: "none",
};

const labelStyle = {
  display: "block",
  fontSize: "0.75rem",
  fontWeight: 700,
  color: "#475569",
  marginBottom: "0.4rem",
  textTransform: "uppercase", letterSpacing: "0.05em",
};

/* ─────────────────────────────────────────────────────────────────
   Main Form Logic
───────────────────────────────────────────────────────────────── */
function ProductForm() {
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  /* ── form state ── */
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [pricing, setPricing] = useState([{ weight: "", price: "", stock: "", isCustomWeight: false }]);
  const [isActive, setIsActive] = useState(true);

  /* ── category data ── */
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [catLoading, setCatLoading] = useState(true);
  const [subLoading, setSubLoading] = useState(false);
  const [catError, setCatError] = useState(null);

  /* ── file upload / images ── */
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]); // URLs from backend (for edit)
  const fileInputRef = useRef(null);

  /* ── ui state ── */
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', msg: string }

  // 1. Fetch categories dynamically based on businessType
  useEffect(() => {
    const adminId = user?.id || user?._id || user?.admin_id;
    if (!businessType || !adminId) {
      setCategories([]);
      setSubcategories([]);
      return;
    }
    setCatLoading(true);
    fetch(`${API_BASE}/categories/by-business-type/${businessType}?admin_id=${adminId}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      })
      .then((data) => {
        // endpoint returns {"business_type": "...", "count": N, "data": [...]} usually
        const catList = Array.isArray(data) ? data : (data.data || []);
        setCategories(catList);
        setCatError(null);
      })
      .catch((err) => {
        setCatError(err.message || "Failed to load categories.");
      })
      .finally(() => setCatLoading(false));
  }, [businessType, user]);

  // 2. Fetch product details if `editId` is present
  useEffect(() => {
    if (!editId) return;
    setLoading(true);
    fetch(`${API_BASE}/products/get_product/${editId}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load product");
        return r.json();
      })
      .then((data) => {
        let p = data;
        if (data.data) p = data.data; // unwrap if nested

        setProductName(p.product_name || "");
        setDescription(p.description || "");
        setBusinessType(p.business_type || "");
        setCategoryId(p.category_id || "");
        setSubcategory(p.subcategory || "");
        if (p.pricing && p.pricing.length > 0) {
          const formattedPricing = p.pricing.map(px => {
            const isStandard = ["1Kg", "500g", "250g"].includes(px.weight);
            return {
              weight: px.weight || "",
              price: px.price || "",
              stock: px.stock || "",
              isCustomWeight: px.weight ? !isStandard : false
            };
          });
          setPricing(formattedPricing);
        }
        setIsActive(p.is_active ?? true);
        if (p.images_url && p.images_url.length > 0) {
          setExistingImages(p.images_url);
          setPreviews(p.images_url);
        }
      })
      .catch((err) => setStatus({ type: "error", msg: "Failed to load product data." }))
      .finally(() => setLoading(false));
  }, [editId]);

  // 3. Keep subcategories aligned with the selected categoryId
  useEffect(() => {
    if (!categoryId || categories.length === 0) {
      setSubcategories([]);
      return;
    }
    const cat = categories.find((c) => {
      const id = c.id ?? c._id ?? c.category_id;
      return id === categoryId;
    });
    if (cat && cat.subcategory && cat.subcategory.length > 0) {
      // Map to string names because backend returns [{"name": "string"}]
      const subNames = cat.subcategory.map(s => typeof s === 'object' ? s.name : s);
      setSubcategories(subNames);
    } else {
      setSubcategories([]);
    }
  }, [categoryId, categories]);

  /* ── pricing rows (dynamic) ── */
  const handlePricingChange = (index, field, val) => {
    const newP = [...pricing];
    newP[index][field] = val;
    setPricing(newP);
  };
  const addPricingRow = () => {
    setPricing([...pricing, { weight: "", price: "", stock: "", isCustomWeight: false }]);
  };
  const removePricingRow = (index) => {
    if (pricing.length === 1) return;
    setPricing(pricing.filter((_, i) => i !== index));
  };

  /* ── file handlers ── */
  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selected]);

    // create previews
    selected.forEach((file) => {
      const url = URL.createObjectURL(file);
      setPreviews((prev) => [...prev, url]);
    });
  };

  const removePreview = (index) => {
    // Determine if we are removing an existing backend image or a newly selected file
    if (index < existingImages.length) {
      // It's an existing image
      const newExisting = existingImages.filter((_, i) => i !== index);
      setExistingImages(newExisting);
    } else {
      // It's a new file. Adjust index
      const idxInFiles = index - existingImages.length;
      setFiles(files.filter((_, i) => i !== idxInFiles));
    }
    // Remove from universal previews list
    setPreviews(previews.filter((_, i) => i !== index));
  };

  /* ── unified form submission ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    const fd = new FormData();
    fd.append("product_name", productName);
    fd.append("description", description);
    fd.append("business_type", businessType);
    fd.append("category_id", categoryId);
    if (subcategory) fd.append("subcategory", subcategory);

    // Check if we have proper pricing, otherwise default it so backend doesn't crash on validation
    const validPricing = pricing.filter(p => p.weight && p.price).map(p => ({
      weight: p.weight,
      price: parseFloat(p.price) || 0,
      stock: parseInt(p.stock) || 0
    }));
    if (validPricing.length === 0) validPricing.push({ weight: "Default", price: 0, stock: 0 });

    fd.append("pricing", JSON.stringify(validPricing));
    fd.append("is_active", isActive);

    // Automatically attach admin_id from logged-in user
    const adminId = user?.id || user?._id || user?.admin_id || "";
    if (adminId) {
      fd.append("admin_id", adminId);
    }

    try {
      // 1. Upload new files to S3 via uploads_router if any
      let finalImageUrls = [...existingImages]; // default to existing images

      if (files.length > 0) {
        const uploadFd = new FormData();
        files.forEach((f) => uploadFd.append("files", f)); // backend expects 'files'

        const uploadRes = await fetch(`${API_BASE}/imagesuploads/images`, {
          method: "POST",
          body: uploadFd
        });

        if (!uploadRes.ok) {
          throw new Error("S3 Image Upload Failed");
        }
        const uploadData = await uploadRes.json();
        if (uploadData.image_urls) {
          finalImageUrls = [...finalImageUrls, ...uploadData.image_urls];
        }
      }

      // 2. Append the final JSON list of URLs to the product data
      fd.append("image_urls", JSON.stringify(finalImageUrls));

      const method = editId ? "PUT" : "POST";
      const url = editId
        ? `${API_BASE}/products/update_product/${editId}`
        : `${API_BASE}/products/create_product`;

      const res = await fetch(url, { method, body: fd });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `Server returned ${res.status}`);
      }

      setStatus({ type: "success", msg: editId ? "Product updated successfully!" : "Product created successfully!" });

      // if creating, reset form
      if (!editId) {
        setProductName("");
        setDescription("");
        setBusinessType("");
        setCategoryId("");
        setSubcategory("");
        setPricing([{ weight: "", price: "", stock: "", isCustomWeight: false }]);
        setFiles([]);
        setPreviews([]);
        setExistingImages([]);
      }

      // scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", msg: err.message || "Failed to submit." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout
      title={editId ? "Edit Product" : "Products"}
      subtitle={editId ? "Add, edit, delete, upload images" : "Add, edit, delete, upload images"}
      headerAction={
        <Link
          href="/products"
          style={{
            display: "inline-flex", alignItems: "center", gap: "0.4rem",
            padding: "0.55rem 1.1rem",
            borderRadius: "0.4rem",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            color: "#475569", fontSize: "0.85rem", fontWeight: 600,
            textDecoration: "none",
            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
          }}
        >
          <Package size={16} /> View Products
        </Link>
      }
    >
      <style>{`
        .form-card {
          animation: slideUp 0.5s ease backwards;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .file-drop {
          border: 2px dashed rgba(234,179,8,0.4);
          background: rgba(234,179,8,0.03);
          border-radius: 0.75rem;
          padding: 2.5rem 1rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        .file-drop:hover {
          background: rgba(234,179,8,0.08);
          border-color: #eab308;
        }
        .remove-img-btn {
          position: absolute;
          top: 4px; right: 4px;
          background: rgba(0,0,0,0.6);
          color: white; border: none; border-radius: 99px;
          width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;
          cursor: pointer; backdrop-filter: blur(4px);
        }
        @keyframes spin {
          100% { transform: rotate(360deg); }
        }
        .spin-icon {
          animation: spin 1s linear infinite;
        }
        input:focus, textarea:focus, select:focus {
           border-color: #eab308 !important;
           box-shadow: 0 0 0 3px rgba(234,179,8, 0.15) !important;
        }
      `}</style>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <form
          className="form-card"
          onSubmit={handleSubmit}
          style={{
            width: "100%",
            maxWidth: 800,
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "0.5rem",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            padding: "2rem",
            display: "flex",
            flexDirection: "column",
            gap: "2rem",
          }}
        >
          {/* status banner */}
          {status && (
            <div style={{
              background: status.type === "success" ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.1)",
              border: `1px solid ${status.type === "success" ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
              color: status.type === "success" ? "#166534" : "#b91c1c",
              padding: "0.85rem 1rem",
              borderRadius: "0.5rem",
              fontSize: "0.9rem", fontWeight: 600,
              display: "flex", alignItems: "center", gap: "0.5rem"
            }}>
              {status.type === "success" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
              {status.msg}
            </div>
          )}

          <Section title="Basic Details" icon={<FileText size={18} />}>
            <div style={{ display: "grid", gap: "1.2rem" }}>
              <div>
                <label style={labelStyle}>Product Name *</label>
                <input
                  style={inputStyle}
                  placeholder="e.g. Mixed Pickle"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={labelStyle}>Description *</label>
                <textarea
                  style={{ ...inputStyle, resize: "vertical", minHeight: "100px" }}
                  placeholder="Describe the product..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>
            </div>
          </Section>

          <Section title="Categorization" icon={<FolderTree size={18} />}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={labelStyle}>Business Type *</label>
                <select style={inputStyle} value={businessType} onChange={(e) => {
                  if (businessType !== e.target.value) {
                    setCategoryId("");
                    setSubcategory("");
                  }
                  setBusinessType(e.target.value);
                }} required>
                  <option value="" disabled>Select Business Type</option>
                  <option value="retail">Retail</option>
                  <option value="wholesale">Wholesale</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Category *</label>
                {catLoading ? (
                  <div style={{ fontSize: "0.8rem", color: "#eab308" }}>Loading categories...</div>
                ) : catError ? (
                  <div style={{ fontSize: "0.8rem", color: "#ef4444" }}>{catError}</div>
                ) : (
                  <select style={inputStyle} value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                    <option value="" disabled>Select Category</option>
                    {categories.map((c) => {
                      const id = c.id ?? c._id ?? c.category_id;
                      return <option key={id} value={id}>{c.name ?? c.category_name ?? id}</option>
                    })}
                  </select>
                )}
              </div>

              <div>
                <label style={{ ...labelStyle, opacity: subcategories.length === 0 ? 0.5 : 1 }}>
                  Subcategory
                </label>
                <select
                  style={{ ...inputStyle, opacity: subcategories.length === 0 ? 0.7 : 1 }}
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  disabled={subcategories.length === 0}
                >
                  <option value="">{subcategories.length === 0 ? "(None Available)" : "Select Subcategory"}</option>
                  {subcategories.map((sc, i) => <option key={i} value={sc}>{sc}</option>)}
                </select>
              </div>
            </div>
          </Section>

          <Section title="Pricing & Inventory" icon={<Banknote size={18} />}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {pricing.map((row, idx) => (
                <div key={idx} style={{
                  display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap",
                  background: "#f8fafc", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid #e2e8f0"
                }}>
                  <div style={{ flex: "1 1 120px" }}>
                    <label style={{ fontSize: "0.65rem", fontWeight: 700, color: "#64748b", margin: "0 0 2px 2px", display: "block" }}>Variant (e.g. 1Kg) *</label>
                    {row.isCustomWeight ? (
                      <div style={{ display: "flex", gap: "0.2rem" }}>
                        <input
                          style={{ ...inputStyle, padding: "0.45rem 0.6rem" }}
                          placeholder="Type weight..."
                          value={row.weight}
                          onChange={(e) => handlePricingChange(idx, "weight", e.target.value)}
                          required
                        />
                        <button type="button" onClick={() => {
                          handlePricingChange(idx, "isCustomWeight", false);
                          handlePricingChange(idx, "weight", "");
                        }} style={{ background: "transparent", border: "none", color: "#ef4444", fontWeight: 700, cursor: "pointer", fontSize: "1.1rem" }}>✕</button>
                      </div>
                    ) : (
                      <select
                        style={{ ...inputStyle, padding: "0.45rem 0.6rem" }}
                        value={row.weight}
                        onChange={(e) => {
                          if (e.target.value === "custom") {
                            handlePricingChange(idx, "isCustomWeight", true);
                            handlePricingChange(idx, "weight", "");
                          } else {
                            handlePricingChange(idx, "weight", e.target.value);
                          }
                        }}
                        required
                      >
                        <option value="" disabled>Select Option</option>
                        <option value="1Kg">1Kg</option>
                        <option value="500g">500g</option>
                        <option value="250g">250g</option>
                        <option value="custom">Custom</option>
                      </select>
                    )}
                  </div>
                  <div style={{ flex: "1 1 90px" }}>
                    <label style={{ fontSize: "0.65rem", fontWeight: 700, color: "#64748b", margin: "0 0 2px 2px", display: "block" }}>Price (₹) *</label>
                    <input
                      style={{ ...inputStyle, padding: "0.45rem 0.6rem" }}
                      type="number" step="0.01" min="0"
                      value={row.price}
                      onChange={(e) => handlePricingChange(idx, "price", e.target.value)}
                      required
                    />
                  </div>
                  <div style={{ flex: "1 1 90px" }}>
                    <label style={{ fontSize: "0.65rem", fontWeight: 700, color: "#64748b", margin: "0 0 2px 2px", display: "block" }}>Stock Qty *</label>
                    <input
                      style={{ ...inputStyle, padding: "0.45rem 0.6rem" }}
                      type="number" min="0"
                      value={row.stock}
                      onChange={(e) => handlePricingChange(idx, "stock", e.target.value)}
                      required
                    />
                  </div>
                  {pricing.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePricingRow(idx)}
                      style={{ background: "transparent", border: "none", color: "#ef4444", cursor: "pointer", marginTop: "16px", padding: "0.2rem" }}
                      title="Remove variant"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addPricingRow}
                style={{
                  alignSelf: "flex-start",
                  background: "transparent", border: "1px dashed #cbd5e1",
                  color: "#eab308", fontSize: "0.8rem", fontWeight: 600,
                  display: "flex", alignItems: "center", gap: "0.4rem",
                  padding: "0.4rem 1rem", borderRadius: "0.375rem", cursor: "pointer"
                }}
              >
                <Plus size={16} /> Add Variant
              </button>
            </div>
          </Section>

          <Section title="Media Upload" icon={<ImageIcon size={18} />}>
            <div
              className="file-drop"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
            >
              <input
                type="file"
                multiple
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <Upload color="#eab308" size={32} style={{ opacity: 0.8, marginBottom: "0.5rem" }} />
              <h4 style={{ margin: "0 0 0.2rem", color: "#0f172a", fontSize: "0.95rem" }}>
                Click or Drag Images here
              </h4>
              <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>
                Supported: JPG, PNG, WEBP
              </p>
            </div>

            {previews.length > 0 && (
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1rem" }}>
                {previews.map((src, i) => (
                  <div key={i} style={{ position: "relative", width: 80, height: 80, borderRadius: "0.375rem", overflow: "hidden", border: "1px solid #e2e8f0" }}>
                    <img src={src} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <button type="button" className="remove-img-btn" onClick={() => removePreview(i)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Section>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              style={{
                position: "relative",
                width: "48px", height: "26px",
                borderRadius: "99px",
                background: isActive ? "#eab308" : "#cbd5e1",
                border: "none", cursor: "pointer", transition: "background 0.2s"
              }}
            >
              <div style={{
                position: "absolute", top: 3,
                left: isActive ? "25px" : "3px",
                width: 20, height: 20,
                background: "#fff", borderRadius: "50%",
                transition: "left 0.2s",
                boxShadow: "0 1px 3px rgba(0,0,0,0.2)"
              }} />
            </button>
            <div>
              <strong style={{ display: "block", fontSize: "0.9rem", color: "#0f172a" }}>
                {isActive ? "Product is Active" : "Product is Hidden"}
              </strong>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                Toggle to hide this product from the storefront.
              </span>
            </div>
          </div>

          <button
            id="submit-btn"
            type="submit"
            disabled={loading}
            style={{
              marginTop: "1.5rem",
              padding: "0.85rem 2.5rem",
              borderRadius: "0.375rem",
              border: "1px solid #a16207",
              background: loading ? "#fde047" : "#eab308",
              color: "#fff",
              fontWeight: 600,
              fontSize: "0.95rem",
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              alignSelf: "flex-end", // Align to right like amazon
              boxShadow: loading ? "none" : "0 2px 5px rgba(234,179,8,0.2)",
              transition: "background 0.2s, box-shadow 0.2s",
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = "#ca8a04"; }}
            onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = "#eab308"; }}
          >
            {loading && <Spinner />}
            {loading ? (editId ? "Updating Product…" : "Creating Product…") : (editId ? "Update Product" : "Create Product")}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div style={{ padding: "4rem", textAlign: "center", color: "#94a3b8" }}>Loading Data...</div>}>
      <ProductForm />
    </Suspense>
  );
}