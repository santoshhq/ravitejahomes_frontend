"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  Package, 
  ChevronRight, 
  Search, 
  Filter, 
  RefreshCw,
  ShoppingBag,
  ArrowLeft,
  Calendar,
  CreditCard,
  User,
  ShieldCheck,
  X
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { API_BASE } from "@/lib/apiConfig";


const THEME = {
  primary: "#b91c1c",
  dark: "#0f172a",
  bg: "#f8fafc",
  white: "#ffffff",
  border: "#e2e8f0"
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
    const { token, getAdminId } = useAuthStore();

  const fetchOrders = async () => {
    setLoading(true);
        try {
            const adminId = getAdminId();
            if (adminId) {
                const res = await axios.get(`${API_BASE}/orders/admin/all-orders?adminid=${adminId}`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });
                setOrders(res.data.data || res.data || []);
                return;
            }
            toast.error("Admin id missing in login response");
        } catch (err) {
            console.error("Admin fetch failed", err);
            toast.error("Unable to load admin orders");
        } finally {
            setLoading(false);
        }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const filteredOrders = orders.filter(o => {
    if (filter === "all") return true;
    return o.order_status?.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="min-h-screen font-sans" style={{ background: THEME.bg }}>
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="fixed top-0 left-0 w-full h-20 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
            <Link href="/testing-dashboard">
                <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <ArrowLeft size={20} />
                </button>
            </Link>
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg" style={{ background: THEME.primary }}>
                    <Package size={20} />
                </div>
                <div>
                    <h1 className="text-xl font-black tracking-tight" style={{ color: THEME.dark }}>ORDER MANAGEMENT</h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Administrative Data Hub</p>
                </div>
            </div>
        </div>

        <div className="flex items-center gap-4">
            <button 
                onClick={fetchOrders}
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-all text-slate-600"
            >
                <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
            <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                {["all", "pending", "confirmed", "shipped"].map(f => (
                    <button 
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? "bg-white shadow-sm text-slate-900" : "opacity-40 hover:opacity-100"}`}
                    >
                        {f}
                    </button>
                ))}
            </div>
        </div>
      </header>

      <main className="pt-32 pb-20 px-8 max-w-7xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <div className="space-y-2">
                <h2 className="text-5xl font-black italic tracking-tighter" style={{ color: THEME.dark }}>Logistix<br/><span style={{ color: THEME.primary }}>Manifest.</span></h2>
            </div>
            <div className="relative group w-full md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
                <input 
                    placeholder="Search Order ID, Name..."
                    className="w-full pl-12 pr-6 py-4 bg-white rounded-2xl border border-slate-200 focus:border-red-500 outline-none transition-all shadow-sm"
                />
            </div>
        </div>

        {loading ? (
            <div className="grid grid-cols-1 gap-6">
                {[1,2,3].map(i => (
                    <div key={i} className="h-32 bg-white rounded-3xl animate-pulse border border-slate-100" />
                ))}
            </div>
        ) : filteredOrders.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
                {filteredOrders.map((order) => (
                    <motion.div 
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white p-8 rounded-[2.5rem] border border-slate-200/50 shadow-xl shadow-slate-200/20 flex flex-col md:flex-row justify-between items-center gap-8 group hover:border-red-100 transition-all"
                    >
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 border border-slate-100 flex items-center justify-center font-mono text-xs font-black text-slate-400">
                                #{order.id?.slice(-6).toUpperCase() || 'SYS'}
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-xl font-bold tracking-tight text-slate-900">{order.shipping_address?.name || "Guest Order"}</h4>
                                <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(order.created_at).toLocaleDateString()}</span>
                                    <span className="flex items-center gap-1"><User size={12}/> {order.user_email}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-center md:items-end gap-3 text-center md:text-right">
                             <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm ${order.order_status === 'confirmed' ? 'bg-green-50 text-green-700 ring-1 ring-green-100' : 'bg-red-50 text-red-700 ring-1 ring-red-100'}`}>
                                {order.order_status?.toUpperCase() || 'PENDING'}
                            </div>
                            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-300">
                                <span className="flex items-center gap-1 text-green-600"><ShieldCheck size={12}/> Verified</span>
                                <span className="flex items-center gap-1"><CreditCard size={12}/> {order.payment_status}</span>
                            </div>
                        </div>

                        <div className="text-right">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-1">Settlement</p>
                            <p className="text-3xl font-black italic tracking-tighter" style={{ color: THEME.primary }}>₹{order.grand_total}</p>
                        </div>

                        <button className="p-4 bg-slate-50 rounded-2xl group-hover:bg-red-50 transition-all group-hover:text-red-600">
                            <ChevronRight size={20} />
                        </button>
                    </motion.div>
                ))}
            </div>
        ) : (
            <div className="py-40 flex flex-col items-center justify-center opacity-20 italic font-black text-2xl tracking-tighter text-slate-400">
                <Package size={80} className="mb-4" />
                NO SHIPMENTS FOUND
            </div>
        )}
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl p-8 md:p-12 overflow-y-auto max-h-[90vh] relative"
            >
              <button 
                onClick={() => setSelectedOrder(null)}
                className="absolute top-8 right-8 p-3 hover:bg-slate-100 rounded-full"
              >
                <X size={24} />
              </button>

              <div className="space-y-10">
                <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600 block mb-2">Order Manifest</span>
                    <h3 className="text-3xl font-black tracking-tighter" style={{ color: THEME.dark }}>#{selectedOrder.id?.slice(-8).toUpperCase()}</h3>
                    <p className="text-xs font-bold text-slate-400 mt-1">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-300">Recipient</h5>
                        <div className="space-y-1">
                            <p className="font-black text-slate-800">{selectedOrder.shipping_address?.name}</p>
                            <p className="text-sm font-bold text-slate-400">{selectedOrder.shipping_address?.mobile}</p>
                            <p className="text-sm font-bold text-slate-400">{selectedOrder.user_email}</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-300">Shipping To</h5>
                        <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-600 leading-relaxed">
                                {selectedOrder.shipping_address?.address_line},<br/>
                                {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state}, {selectedOrder.shipping_address?.country} - {selectedOrder.shipping_address?.pincode}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-300">Itemized Breakdown</h5>
                    <div className="space-y-4">
                        {selectedOrder.items?.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <img src={item.image_url} className="w-12 h-12 rounded-xl object-cover border border-white shadow-sm" />
                                    <div>
                                        <p className="text-sm font-black text-slate-800">{item.product_name}</p>
                                        <p className="text-[10px] font-bold text-slate-400">{item.weight} × {item.quantity}</p>
                                    </div>
                                </div>
                                <span className="font-black text-slate-800 italic tracking-tighter">₹{item.price * item.quantity}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-100 flex justify-between items-end">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-1">Grand Total Settlement</p>
                        <h3 className="text-4xl font-black italic tracking-tighter" style={{ color: THEME.primary }}>₹{selectedOrder.grand_total}</h3>
                    </div>
                    <div className="text-right">
                        <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${selectedOrder.payment_status === 'paid' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                            {selectedOrder.payment_status?.toUpperCase()}
                        </span>
                    </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,800;1,800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; overflow-x: hidden; }
      `}</style>
    </div>
  );
}
