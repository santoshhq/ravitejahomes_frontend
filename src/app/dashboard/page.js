"use client";

import { useState, useEffect, Suspense } from "react";
import { useAuthStore } from "@/store/authStore";
import AdminLayout from "@/components/AdminLayout";
import { API_BASE } from "@/lib/apiConfig";
import { 
  Users, 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  Loader2,
  AlertCircle
} from "lucide-react";


function DashboardContent() {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    retail: 0,
    wholesale: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const adminId = user?.id || user?._id || user?.admin_id;
    if (!adminId) return;

    const fetchData = async () => {
      try {
        // Fetch products to count
        const pRes = await fetch(`${API_BASE}/products/by-admin/${adminId}`);
        const pData = await pRes.json();
        const products = Array.isArray(pData) ? pData : (pData.data || []);
        
        // Fetch categories to count
        const cRes = await fetch(`${API_BASE}/categories/`);
        const cData = await cRes.json();
        const categories = Array.isArray(cData) ? cData : (cData.data || []);

        setStats({
          products: products.length,
          categories: categories.length,
          retail: products.filter(p => p.business_type === 'retail').length,
          wholesale: products.filter(p => p.business_type === 'wholesale').length
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const StatCard = ({ title, value, icon, color, description }) => (
    <div style={{
      background: "white", padding: "1.5rem", borderRadius: "0.75rem", border: "1px solid #e2e8f0",
      display: "flex", justifyContent: "space-between", alignItems: "flex-start", flex: "1 1 240px"
    }}>
      <div>
        <p style={{ color: "#64748b", fontSize: "0.85rem", fontWeight: 600, margin: "0 0 0.5rem" }}>{title}</p>
        <h3 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>{value}</h3>
        {description && <p style={{ fontSize: "0.75rem", color: "#94a3b8", margin: "0.5rem 0 0" }}>{description}</p>}
      </div>
      <div style={{ 
        width: "48px", height: "48px", borderRadius: "0.75rem", background: `${color}15`, 
        display: "flex", alignItems: "center", justifyContent: "center", color: color 
      }}>
        {icon}
      </div>
    </div>
  );

  return (
    <AdminLayout title="Dashboard" subtitle="Store overview and analytics">
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
          <Loader2 className="spin-icon" size={32} color="#eab308" />
        </div>
      ) : error ? (
        <div style={{ padding: "2rem", background: "#fef2f2", color: "#ef4444", borderRadius: "0.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <AlertCircle size={20} /> {error}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
            <StatCard 
              title="Total Products" 
              value={stats.products} 
              icon={<Package size={24} />} 
              color="#eab308"
              description="Inventory in catalog"
            />
            <StatCard 
              title="Retail Items" 
              value={stats.retail} 
              icon={<ShoppingCart size={24} />} 
              color="#22c55e"
              description="B2C catalog"
            />
            <StatCard 
              title="Wholesale Items" 
              value={stats.wholesale} 
              icon={<TrendingUp size={24} />} 
              color="#3b82f6"
              description="B2B catalog"
            />
            <StatCard 
              title="Categories" 
              value={stats.categories} 
              icon={<Users size={24} />} 
              color="#a78bfa"
              description="Product taxonomy"
            />
          </div>

          <div style={{ 
            background: "white", padding: "2rem", borderRadius: "0.75rem", border: "1px solid #e2e8f0",
            minHeight: "300px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            textAlign: "center"
          }}>
            <TrendingUp size={48} color="#94a3b8" strokeWidth={1} style={{ marginBottom: "1rem" }} />
            <h4 style={{ margin: 0, color: "#0f172a" }}>Sales (Last 7 Days)</h4>
            <p style={{ color: "#64748b", fontSize: "0.9rem", maxWidth: "400px", marginTop: "0.5rem" }}>
              Analytics and revenue tracking will appear here once the Orders module is integrated.
            </p>
          </div>
        </div>
      )}
      <style>{`
        .spin-icon { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </AdminLayout>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
