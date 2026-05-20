"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { API_BASE } from "@/lib/apiConfig";


/* ─────────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────────── */
function formatPrice(p) {
  const n = parseFloat(p);
  return isNaN(n) ? p : `₹${n.toLocaleString("en-IN")}`;
}

function StockBadge({ stock }) {
  const n = parseInt(stock, 10);
  if (isNaN(n)) return null;
  
  let label, color, bg;
  if (n === 0) {
    label = "Out of Stock"; color = "#ef4444"; bg = "rgba(239,68,68,0.12)";
  } else if (n <= 10) {
    label = `Low Stock · ${n} left`; color = "#f59e0b"; bg = "rgba(245,158,11,0.12)";
  } else {
    label = `In Stock · ${n} units`; color = "#22c55e"; bg = "rgba(34,197,94,0.12)";
  }

  return (
    <span style={{ 
      fontSize: "0.75rem", fontWeight: 700,
      color, background: bg,
      padding: "0.25rem 0.6rem", borderRadius: 99,
      display: "inline-flex", alignItems: "center"
    }}>
      {label}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Main Component
───────────────────────────────────────────────────────────────── */
export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/products/get_product/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Server error ${r.status}`);
        return r.json();
      })
      .then((data) => {
        const payload = data?.data ? data.data : data;
        setProduct(payload);
        setError(null);
      })
      .catch((err) => setError(err.message || "Failed to load product details"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", padding: "3rem 1rem", display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
        <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
        <div style={{ width: "100%", maxWidth: 1000, display: "flex", gap: "2rem", flexDirection: "column" }}>
          {/* Skeleton Loaders */}
          <div style={{ height: 400, borderRadius: "1rem", background: "rgba(255,255,255,0.05)", animation: "pulse 1.5s ease infinite" }} />
          <div style={{ height: 40, borderRadius: "0.5rem", width: "40%", background: "rgba(255,255,255,0.05)", animation: "pulse 1.5s ease infinite" }} />
          <div style={{ height: 200, borderRadius: "0.5rem", background: "rgba(255,255,255,0.05)", animation: "pulse 1.5s ease infinite" }} />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ minHeight: "100vh", padding: "3rem 1rem", display: "flex", justifyContent: "center" }}>
        <div style={{ textAlign: "center", padding: "3rem", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "1rem", maxWidth: 500 }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⚠️</div>
          <h2 style={{ color: "#f87171", margin: "0 0 1rem 0" }}>Failed to Load Product</h2>
          <p style={{ color: "#64748b", marginBottom: "1.5rem" }}>{error}</p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <Link href="/products" style={{ padding: "0.5rem 1rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f5f9", borderRadius: "0.5rem", textDecoration: "none" }}>Back to Products</Link>
            <button onClick={() => window.location.reload()} style={{ padding: "0.5rem 1rem", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", borderRadius: "0.5rem", cursor: "pointer", fontWeight: 600 }}>Retry</button>
          </div>
        </div>
      </div>
    );
  }

  const images = product.images_url || [];
  const mainImage = images.length > 0 ? images[activeImg] : null;
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const reviewCount = reviews.length;
  const avgRating = reviewCount
    ? Math.round((reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviewCount) * 10) / 10
    : 0;
  const filledStars = Math.round(avgRating);

  return (
    <>
      <style>{`
        :root {
          --paper: #fefcf7;
          --ink: #1f2937;
          --muted: #6b7280;
          --accent: #e58a2a;
          --accent-dark: #c96a10;
          --card: #ffffff;
          --ring: rgba(229,138,42,0.25);
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .product-page {
          min-height: 100vh;
          background:
            radial-gradient(900px 400px at 10% -10%, rgba(229,138,42,0.15), transparent 60%),
            radial-gradient(700px 350px at 90% -10%, rgba(15,23,42,0.12), transparent 60%),
            var(--paper);
          color: var(--ink);
          padding: 2.5rem 1.5rem 4rem;
          font-family: "Space Grotesk", "Fraunces", sans-serif;
        }
        .product-shell { max-width: 1100px; margin: 0 auto; animation: fadeIn 0.4s ease both; }
        .crumb { color: var(--muted); text-decoration: none; font-weight: 600; display: inline-flex; gap: 0.4rem; }
        .hero {
          display: grid;
          grid-template-columns: minmax(320px, 1.1fr) minmax(320px, 1fr);
          gap: 2.5rem;
          margin-top: 1.5rem;
        }
        .gallery {
          background: var(--card);
          border-radius: 1.5rem;
          padding: 1.25rem;
          box-shadow: 0 20px 50px rgba(15,23,42,0.08);
          border: 1px solid rgba(15,23,42,0.06);
        }
        .main-shot {
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 1rem;
          overflow: hidden;
          background: #f5f5f4;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .thumbs { margin-top: 0.85rem; display: flex; gap: 0.6rem; flex-wrap: wrap; }
        .thumb {
          height: 72px; width: 72px; border-radius: 0.8rem; overflow: hidden; cursor: pointer;
          border: 2px solid transparent; transition: all 0.2s ease; opacity: 0.8;
        }
        .thumb.active { border-color: var(--accent); opacity: 1; box-shadow: 0 10px 20px rgba(229,138,42,0.25); }
        .details {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .pill {
          display: inline-flex; align-items: center; gap: 0.35rem;
          padding: 0.25rem 0.75rem; border-radius: 999px;
          font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
        }
        .pill.active { background: rgba(16,185,129,0.12); color: #0f766e; border: 1px solid rgba(16,185,129,0.3); }
        .pill.inactive { background: rgba(100,116,139,0.12); color: #64748b; border: 1px solid rgba(100,116,139,0.25); }
        .pill.type { background: rgba(229,138,42,0.12); color: var(--accent-dark); border: 1px solid rgba(229,138,42,0.35); }
        .price-grid { display: grid; gap: 0.75rem; }
        .price-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 0.85rem 1rem; border-radius: 0.9rem; background: #fff7ed;
          border: 1px solid rgba(229,138,42,0.2);
        }
        .buy-row {
          display: grid; grid-template-columns: 1fr; gap: 0.75rem;
        }
        .cta {
          width: 100%; padding: 0.95rem 1.2rem; border-radius: 0.85rem; border: none;
          background: linear-gradient(135deg, var(--accent), var(--accent-dark));
          color: #fff; font-weight: 800; letter-spacing: 0.02em; text-decoration: none; text-align: center;
          box-shadow: 0 15px 30px rgba(229,138,42,0.35);
        }
        .section-card {
          background: var(--card);
          border: 1px solid rgba(15,23,42,0.06);
          border-radius: 1.2rem;
          padding: 1.3rem 1.5rem;
          box-shadow: 0 10px 25px rgba(15,23,42,0.05);
        }
        .review-card {
          border: 1px solid rgba(15,23,42,0.06);
          border-radius: 1rem;
          padding: 1rem 1.1rem;
          background: #fff;
        }
        @media (max-width: 900px) {
          .hero { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="product-page">
        <div className="product-shell">
          <Link href="/products" className="crumb">
            <span>←</span> Back to All Products
          </Link>

          <div className="hero">
            <section className="gallery">
              <div className="main-shot">
                {mainImage ? (
                  <img src={mainImage} alt={product.product_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ fontSize: "4rem", opacity: 0.3 }}>🍱</div>
                )}
              </div>

              {images.length > 1 && (
                <div className="thumbs">
                  {images.map((img, idx) => (
                    <div key={idx} className={`thumb ${activeImg === idx ? "active" : ""}`} onClick={() => setActiveImg(idx)}>
                      <img src={img} alt={`Thumb ${idx}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="details">
              <div>
                <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.9rem" }}>
                  <span className={`pill ${product.is_active ? "active" : "inactive"}`}>
                    {product.is_active ? "Active" : "Inactive"}
                  </span>
                  <span className="pill type">{product.business_type}</span>
                </div>
                <h1 style={{ fontSize: "2.4rem", fontWeight: 800, margin: "0 0 0.4rem" }}>{product.product_name}</h1>
                {product.subcategory && (
                  <div style={{ color: "#6b7280", fontWeight: 600 }}>{product.subcategory}</div>
                )}
              </div>

              <div className="section-card">
                <div style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#9ca3af", fontWeight: 700 }}>
                  Description
                </div>
                <p style={{ margin: "0.6rem 0 0", color: "#374151", lineHeight: 1.6 }}>
                  {product.description || "No description provided."}
                </p>
              </div>

              <div className="section-card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                  <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700 }}>Pricing & Variants</h3>
                  <div style={{ fontWeight: 700, color: "#c96a10" }}>{reviewCount} reviews</div>
                </div>
                {product.pricing && product.pricing.length > 0 ? (
                  <div className="price-grid">
                    {product.pricing.map((p, i) => (
                      <div key={i} className="price-row">
                        <div>
                          <div style={{ fontWeight: 700 }}>{p.weight}</div>
                          <div style={{ marginTop: "0.25rem" }}><StockBadge stock={p.stock} /></div>
                        </div>
                        <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "#b45309" }}>{formatPrice(p.price)}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ color: "#9ca3af" }}>No pricing variants available.</div>
                )}
              </div>

              <div className="buy-row">
                <Link href={`/?edit=${product.id}`} className="cta">Edit Product</Link>
              </div>
            </section>
          </div>

          <section style={{ marginTop: "2.5rem" }} className="section-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800 }}>Reviews & Ratings</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#b45309" }}>{avgRating.toFixed(1)}</div>
                <div style={{ display: "flex", gap: "2px" }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} style={{ color: i < filledStars ? "#e58a2a" : "#d1d5db" }}>
                      {i < filledStars ? "★" : "☆"}
                    </span>
                  ))}
                </div>
                <div style={{ color: "#9ca3af", fontSize: "0.85rem" }}>({reviewCount})</div>
              </div>
            </div>

            {reviewCount === 0 ? (
              <div style={{ color: "#9ca3af" }}>No reviews yet.</div>
            ) : (
              <div style={{ display: "grid", gap: "0.75rem" }}>
                {reviews.map((r) => (
                  <div key={r.id || r._id} className="review-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{r.review_title || "Review"}</div>
                        <div style={{ color: "#6b7280", fontSize: "0.85rem" }}>{r.display_name || "Anonymous"}</div>
                      </div>
                      <div style={{ fontWeight: 700, color: "#b45309" }}>★ {Number(r.rating) || 0}</div>
                    </div>
                    {r.review_content && (
                      <p style={{ margin: "0.7rem 0 0", color: "#374151", lineHeight: 1.5 }}>{r.review_content}</p>
                    )}
                    {Array.isArray(r.review_images_url) && r.review_images_url.length > 0 && (
                      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem", flexWrap: "wrap" }}>
                        {r.review_images_url.map((url, idx) => (
                          <img
                            key={`${r.id || r._id}-${idx}`}
                            src={url}
                            alt={`Review ${idx + 1}`}
                            style={{ width: 72, height: 72, objectFit: "cover", borderRadius: "0.6rem", border: "1px solid rgba(15,23,42,0.08)" }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
