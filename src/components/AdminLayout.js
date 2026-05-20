"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { LayoutDashboard, Package, Tags, ShoppingCart, Users, Store, LogOut, Loader2, Ticket, Truck, Star, UserCog, ClipboardList } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function AdminLayout({ children, title, subtitle, headerAction }) {
  const pathname = usePathname();
  const logout = useAuthStore(s => s.logout);
  const user = useAuthStore(s => s.user);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'Products', path: '/products', icon: <Package size={18} /> },
    { name: 'Categories', path: '/categories', icon: <Tags size={18} /> },
    { name: 'Orders', path: '/orders', icon: <ShoppingCart size={18} /> },
    { name: 'Guest Orders', path: '/guest-orders', icon: <ClipboardList size={18} /> },
    { name: 'Coupons', path: '/coupons', icon: <Ticket size={18} /> },
    { name: 'Shipping', path: '/shipping', icon: <Truck size={18} /> },
    { name: 'Reviews', path: '/reviews', icon: <Star size={18} /> },
    { name: 'Users', path: '/users', icon: <Users size={18} /> },
    { name: 'Admin Profile', path: '/admin-profile', icon: <UserCog size={18} /> },
  ];

  if (!mounted) return <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}><Loader2 className="spin-icon" size={32} color="#eab308" /></div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: '"Inter", sans-serif' }}>
      <style>{`
        .nav-item:hover {
          background: #f1f5f9 !important;
        }
        .nav-item.active {
          background: #fefce8 !important;
          border-left-color: #eab308 !important;
        }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .spin-icon { animation: spin 1s linear infinite; }
      `}</style>
      
      {/* Sidebar */}
      <aside style={{ width: '260px', background: '#ffffff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '2rem 1.5rem 1rem' }}>
          {/* Brand Logo */}
          <div style={{ width: '3.5rem', height: '3.5rem', borderRadius: '0.75rem', overflow: 'hidden', background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
            <img src="/ravitejafood.jpg" alt="RaviTeja Foods" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <h1 style={{ color: '#0f172a', fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ color: '#eab308', fontSize: '1.4rem' }}>RaviTeja</span> Admin
          </h1>
          <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.6rem' }}>
            Signed in as <strong style={{ color: '#0f172a' }}>{user?.username || 'Admin'}</strong>
          </p>
        </div>

        <nav style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {navItems.map((item) => {
            // The root '/' is currently the Add Product form. We map /products and / to 'Products' tab active for now.
            const isActive = pathname.startsWith(item.path) || (item.path === '/products' && pathname === '/'); 
            
            return (
              <Link key={item.name} href={item.path} className={`nav-item ${isActive ? 'active' : ''}`} style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.85rem 1.25rem', borderRadius: '0.5rem',
                textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600,
                color: isActive ? '#0f172a' : '#64748b',
                borderLeft: '4px solid transparent',
                transition: 'all 0.2s',
                marginLeft: '-1rem', paddingLeft: '1.25rem', // to make border flush with sidebar edge? No, let's keep it inset
              }}>
                <span style={{ color: isActive ? '#eab308' : '#94a3b8' }}>{item.icon}</span>
                {item.name}
              </Link>
            )
          })}
          
          <div style={{ margin: '1.5rem 0 1rem', height: '1px', background: '#e2e8f0' }} />
          
          <Link href="/testing-dashboard" className="nav-item" style={{
             display: 'flex', alignItems: 'center', gap: '0.75rem',
             padding: '0.85rem 1.25rem', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600, color: '#0f172a',
             borderRadius: '0.5rem', transition: 'all 0.2s'
          }}>
            <Store size={18} color="#94a3b8" /> View Store
          </Link>
          
          <button onClick={logout} className="nav-item" style={{
             display: 'flex', alignItems: 'center', gap: '0.75rem',
             padding: '0.85rem 1.25rem', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600, color: '#ef4444',
             background: 'none', border: 'none', cursor: 'pointer', outline: 'none', width: '100%', textAlign: 'left',
             borderRadius: '0.5rem', transition: 'all 0.2s'
          }}>
            <LogOut size={18} color="#ef4444" /> Logout
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '2rem 2.5rem', overflowY: 'auto' }}>
        <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>{title}</h2>
            {subtitle && <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0.2rem 0 0' }}>{subtitle}</p>}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {headerAction}
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
