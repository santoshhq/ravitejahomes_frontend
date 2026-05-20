"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingCart,
  ArrowRight,
  Search,
  Mail,
  Home,
  MapPin,
  Phone,
  User,
  CreditCard as PaymentIcon,
  Package,
  ShieldCheck,
  ChevronRight,
  Check
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import confetti from "canvas-confetti";
import { useAuthStore } from "@/store/authStore";
import { API_BASE } from "@/lib/apiConfig";

// --- Configuration ---

const THEME = {
  primary: "#ea580c", // Orange 600
  dark: "#0f172a", // Slate 900
  muted: "#64748b", // Slate 500
  border: "#e2e8f0", // Slate 200
  bg: "#fafaf9", // Stone 50
  surface: "#ffffff",
};

export default function PremiumStorefront() {
  const [guestId, setGuestId] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(null);
  const [activeView, setActiveView] = useState("shop");
  const [orders, setOrders] = useState([]);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [loading, setLoading] = useState({ products: false, cart: false, checkout: false, orders: false });
  const { token, getAdminId } = useAuthStore();
  const [userEmail, setUserEmail] = useState("");
  const [address, setAddress] = useState({ name: "", mobile: "", address_line: "", city: "", state: "", country: "", pincode: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [quickView, setQuickView] = useState({ open: false, product: null, loading: false, error: null });

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [shippingEstimate, setShippingEstimate] = useState(null);
  const [isResettingEmptyCart, setIsResettingEmptyCart] = useState(false);

  const getErrorMessage = (err, fallback) => {
    const detail = err?.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail
        .map(item => item?.msg || item?.message || JSON.stringify(item))
        .join(", ");
    }
    if (detail && typeof detail === "object") {
      return detail.message || JSON.stringify(detail);
    }
    return fallback;
  };

  useEffect(() => {
    const gid = localStorage.getItem("guest_id") || "guest_" + Math.random().toString(36).substring(7);
    localStorage.setItem("guest_id", gid);
    setGuestId(gid);
    
    loadProducts();
    refreshCart(gid);
    fetchOrders(gid);
    
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    const fetchCountries = async () => {
      try {
        const res = await axios.get(`${API_BASE}/shipping/countries`);
        setCountries(res.data.countries || []);
      } catch (err) {
        console.error("Failed to load countries");
      }
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    const fetchStates = async () => {
      if (!address.country) {
        setStates([]);
        return;
      }
      try {
        const res = await axios.get(`${API_BASE}/shipping/countries/${address.country}/states`);
        setStates(res.data.states || []);
      } catch (err) {
        console.error("Failed to load states");
        setStates([]);
      }
    };
    fetchStates();
  }, [address.country]);

  useEffect(() => {
    const getEstimate = async () => {
      if (address.country && address.state && address.pincode && guestId && cart?.items?.length > 0) {
        try {
          const res = await axios.post(`${API_BASE}/orders/delivery-estimate`, {
            country: address.country,
            state: address.state,
            pincode: address.pincode,
            guest_id: guestId
          });
          setShippingEstimate(res.data);
        } catch (err) {
          setShippingEstimate(null);
          console.error("Shipping estimate failed");
        }
      } else {
        setShippingEstimate(null);
      }
    };
    
    const timeout = setTimeout(getEstimate, 500);
    return () => clearTimeout(timeout);
  }, [address.country, address.state, address.pincode, guestId, cart]);

  const loadProducts = async () => {
    setLoading(p => ({ ...p, products: true }));
    try {
      const res = await axios.get(`${API_BASE}/products/get_active_products`);
      setProducts(res.data.data || res.data || []);
    } catch (err) {
      toast.error("Catalog currently unavailable");
    } finally {
      setLoading(p => ({ ...p, products: false }));
    }
  };

  const refreshCart = async (gid) => {
    setLoading(p => ({ ...p, cart: true }));
    try {
      const res = await axios.get(`${API_BASE}/cart/?guest_id=${gid}`);
      setCart(res.data.data);
    } catch (err) {
      console.error("Cart sync failed: " + err.message);
    } finally {
      setLoading(p => ({ ...p, cart: false }));
    }
  };

  const syncCartAfterChange = async (gid) => {
    const code = cart?.coupon_code || couponCode;
    if (code) {
      try {
        await axios.post(`${API_BASE}/cart/apply-coupon`, { guest_id: gid, coupon_code: code });
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to reapply coupon"));
      }
    }
    await refreshCart(gid);
  };

  const fetchOrders = async () => {
    setLoading(p => ({ ...p, orders: true }));
    try {
      const adminId = getAdminId();
      if (!adminId) {
        toast.error("Admin id missing in login response");
        return;
      }
      const res = await axios.get(`${API_BASE}/orders/admin/all-orders?adminid=${adminId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setOrders(res.data.data || res.data || []);
    } catch (err) {
      console.error("Order fetch failed: " + err.message);
      toast.error("Unable to load admin orders");
    } finally {
      setLoading(p => ({ ...p, orders: false }));
    }
  };

  useEffect(() => {
    const resetEmptyCartState = async () => {
      if (!cart || cart.items?.length) return;
      setShippingEstimate(null);
      setCouponCode("");

      if (cart?.coupon_code && guestId && !isResettingEmptyCart) {
        setIsResettingEmptyCart(true);
        try {
          await axios.delete(`${API_BASE}/cart/remove-coupon?guest_id=${guestId}`);
          await refreshCart(guestId);
        } catch (err) {
          console.error("Failed to reset coupon for empty cart");
        } finally {
          setIsResettingEmptyCart(false);
        }
      }
    };

    resetEmptyCartState();
  }, [cart, guestId, isResettingEmptyCart]);

  const handleAddToCart = async (product, variant) => {
    try {
      const payload = {
        guest_id: guestId,
        items: [{
          product_id: product.id || product._id,
          product_name: product.product_name,
          image_url: product.images_url?.[0] || "",
          weight: variant.weight,
          price: variant.price,
          quantity: 1,
          business_type: product.business_type
        }]
      };
      await axios.post(`${API_BASE}/cart/add-bulk`, payload);
      toast.success("Added to your cart", { icon: '🛍️' });
      await syncCartAfterChange(guestId);
    } catch (err) {
      toast.error("Failed to add item");
    }
  };

  const updateQuantity = async (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty < 0) return;
    try {
      await axios.put(`${API_BASE}/cart/update`, {
        product_id: item.product_id,
        weight: item.weight,
        quantity: newQty,
        guest_id: guestId
      });
      await syncCartAfterChange(guestId);
    } catch (err) {
      toast.error("Failed to update quantity");
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      await axios.post(`${API_BASE}/cart/apply-coupon`, { guest_id: guestId, coupon_code: couponCode });
      toast.success("Coupon applied!");
      refreshCart(guestId);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to apply coupon"));
    }
  };

  const handleRemoveCoupon = async () => {
    try {
      await axios.delete(`${API_BASE}/cart/remove-coupon?guest_id=${guestId}`);
      toast.success("Coupon removed");
      setCouponCode("");
      refreshCart(guestId);
    } catch (err) {
      toast.error("Failed to remove coupon");
    }
  };

  const handleCheckout = async () => {
    if (!userEmail || !userEmail.includes("@")) return toast.error("Valid email required");
    if (!address.name || address.mobile.length < 10 || !address.address_line || !address.city || !address.state || !address.country || !address.pincode) return toast.error("Incomplete delivery information");

    setLoading(p => ({ ...p, checkout: true }));
    try {
      const res = await axios.post(`${API_BASE}/orders/place`, {
        email: userEmail,
        shipping_address: address,
        guest_id: guestId,
        delivery_charges: shippingEstimate?.shipping_charge || 0
      });

      const { razorpay_order_id, razorpay_key, grand_total } = res.data;
      const payableAmount = total || grand_total;

      const options = {
        key: razorpay_key,
        amount: Math.round(payableAmount * 100),
        currency: "INR",
        name: "RaviTeja Foods",
        description: "Premium Order",
        order_id: razorpay_order_id,
        handler: async (resp) => {
          try {
            await axios.post(`${API_BASE}/orders/verify-payment`, {
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
              guest_id: guestId
            });
            confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 }, colors: ['#ea580c', '#ffffff', '#0f172a'] });
            toast.success("Order Placed Successfully!");
            setActiveView("shop");
            setCart(null);
            fetchOrders(guestId);
          } catch (e) {
            console.error("Verification error: " + e.message);
            toast.error(getErrorMessage(e, "Verification failed"));
          }
        },
        prefill: { name: address.name, contact: address.mobile, email: userEmail },
        theme: { color: THEME.primary }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Checkout error: " + err.message);
      toast.error(getErrorMessage(err, "Checkout initiation aborted"));
    } finally {
      setLoading(p => ({ ...p, checkout: false }));
    }
  };

  const filteredProducts = products.filter(p => p.product_name.toLowerCase().includes(searchQuery.toLowerCase()));
  const hasItems = (cart?.items?.length || 0) > 0;
  const subtotal = hasItems ? (cart?.subtotal || 0) : 0;
  const discountAmount = hasItems ? (cart?.discount_amount || 0) : 0;
  const couponApplied = hasItems ? cart?.coupon_code : "";
  const shippingCharge = hasItems ? (shippingEstimate?.shipping_charge || 0) : 0;
  const total = hasItems ? (cart?.total_preview || 0) + shippingCharge : 0;

  const openQuickView = async (productId) => {
    setQuickView({ open: true, product: null, loading: true, error: null });
    try {
      const res = await axios.get(`${API_BASE}/products/get_product/${productId}`);
      const payload = res.data?.data ? res.data.data : res.data;
      setQuickView({ open: true, product: payload, loading: false, error: null });
    } catch (err) {
      setQuickView({ open: true, product: null, loading: false, error: "Failed to load product." });
    }
  };

  const closeQuickView = () => setQuickView({ open: false, product: null, loading: false, error: null });

  return (
    <div className="min-h-screen font-sans" style={{ background: THEME.bg, color: THEME.dark }}>
      <Toaster position="top-center" toastOptions={{ style: { borderRadius: '100px', background: '#333', color: '#fff', fontSize: '14px' } }} />
      
      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 transition-all duration-300 bg-white/80 backdrop-blur-xl border-b border-stone-200/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <button onClick={() => setActiveView("shop")} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-orange-500 to-orange-700 shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform duration-300">
              <ShoppingBag className="text-white" size={20} />
            </div>
            <div className="text-left flex flex-col justify-center">
              <span className="text-xl font-bold tracking-tight text-stone-900 leading-none">RaviTeja<span className="text-orange-600">Foods</span></span>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-2 bg-stone-100/80 p-1.5 rounded-2xl border border-stone-200/50 backdrop-blur-sm">
            <NavTab active={activeView === "shop"} onClick={() => setActiveView("shop")}>Store</NavTab>
            <NavTab active={activeView === "orders"} onClick={() => setActiveView("orders")}>Orders</NavTab>
          </div>
          
          <button 
            onClick={() => setActiveView("cart")}
            className="flex items-center gap-3 hover:bg-stone-100 p-2.5 rounded-2xl transition-all duration-300 group relative"
          >
            <div className="relative">
              <ShoppingCart size={22} className="text-stone-700 group-hover:text-orange-600 transition-colors" />
              {cart?.items?.length > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-orange-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                  {cart.items.length}
                </span>
              )}
            </div>
            <div className="text-left hidden sm:block pr-2">
              <span className="block text-sm font-semibold text-stone-900 leading-none mt-0.5">₹{total}</span>
            </div>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 pb-20 px-6 max-w-7xl mx-auto min-h-[calc(100vh-100px)]">
        <AnimatePresence mode="wait">
          {activeView === "shop" && (
            <motion.div key="shop" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              {/* Hero Section */}
              <section className="store-hero">
                <div className="hero-copy">
                  <span className="hero-kicker">Luxury pantry essentials</span>
                  <h1 className="hero-title">RaviTeja Foods</h1>
                  <p className="hero-sub">
                    A boutique collection of spices, pickles, and celebratory bites. Crafted with heritage recipes and refined presentation.
                  </p>
                  <div className="hero-search">
                    <Search size={18} className="hero-search-icon" />
                    <input
                      placeholder="Search for masalas, pickles, sweets..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="hero-input"
                    />
                  </div>
                </div>
                <div className="hero-panel">
                  <div className="hero-panel-inner">
                    <div className="hero-badge">Handcrafted</div>
                    <h3>Signature Selections</h3>
                    <p>Premium ingredients, traditional recipes, and a boutique finish.</p>
                    <div className="hero-metrics">
                      <div>
                        <span>100%</span>
                        <small>Authentic</small>
                      </div>
                      <div>
                        <span>48h</span>
                        <small>Fresh pack</small>
                      </div>
                      <div>
                        <span>4.8★</span>
                        <small>Avg rating</small>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Grid */}
              {loading.products ? (
                <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin" /></div>
              ) : (
                <div className="product-grid">
                  {filteredProducts.map(p => (
                    <PremiumProductCard
                      key={p.id || p._id}
                      product={p}
                      onAdd={handleAddToCart}
                      onOpen={openQuickView}
                    />
                  ))}
                </div>
              )}
              {!loading.products && filteredProducts.length === 0 && (
                <div className="text-center py-20 text-stone-400">No products found matching your search.</div>
              )}

              <AnimatePresence>
                {quickView.open && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="quickview-backdrop"
                    onClick={closeQuickView}
                  >
                    <motion.div
                      initial={{ y: 30, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 30, opacity: 0 }}
                      className="quickview-panel"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {quickView.loading ? (
                        <div className="quickview-loading">Loading product...</div>
                      ) : quickView.error ? (
                        <div className="quickview-loading">{quickView.error}</div>
                      ) : quickView.product ? (
                        <QuickViewContent product={quickView.product} onAdd={handleAddToCart} />
                      ) : null}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {activeView === "cart" && (
            <motion.div key="cart" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="py-8">
              <div className="flex items-center gap-3 text-stone-500 mb-8 cursor-pointer hover:text-stone-900 w-fit" onClick={() => setActiveView("shop")}>
                <ArrowRight className="rotate-180" size={18} />
                <span className="font-semibold text-sm">Back to Store</span>
              </div>
              
              <div className="flex flex-col lg:flex-row gap-12">
                {/* Cart Items */}
                <div className="flex-1">
                  <h2 className="text-3xl font-bold mb-8">Your Cart <span className="text-stone-400 font-medium text-xl ml-2">({cart?.items?.length || 0})</span></h2>
                  
                  {!cart?.items?.length ? (
                    <div className="bg-white rounded-3xl border border-stone-200 p-16 flex flex-col items-center text-center">
                      <div className="w-24 h-24 bg-stone-100 rounded-full flex items-center justify-center mb-6">
                        <ShoppingBag size={40} className="text-stone-400" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Your cart is empty</h3>
                      <p className="text-stone-500 mb-8">Looks like you haven't added anything yet.</p>
                      <button onClick={() => setActiveView("shop")} className="px-8 py-3 bg-stone-900 text-white rounded-xl font-semibold hover:bg-stone-800 transition-colors">Start Shopping</button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.items.map((item, idx) => (
                        <div key={idx} className="bg-white p-5 rounded-2xl border border-stone-200 flex gap-6 items-center shadow-sm hover:shadow-md transition-shadow">
                          <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                            <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                              <h3 className="font-bold text-lg text-stone-900 truncate">{item.product_name}</h3>
                              <button onClick={() => updateQuantity(item, -item.quantity)} className="text-stone-400 hover:text-red-500 transition-colors p-1"><Trash2 size={18}/></button>
                            </div>
                            <p className="text-sm text-stone-500 mb-3">{item.weight}</p>
                            <div className="flex justify-between items-center mt-auto">
                              <div className="flex items-center bg-stone-100 rounded-lg p-1 border border-stone-200">
                                <button onClick={() => updateQuantity(item, -1)} className="w-8 h-8 flex items-center justify-center text-stone-600 hover:bg-white rounded-md transition-colors shadow-sm"><Minus size={14}/></button>
                                <span className="w-10 text-center font-semibold text-sm">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item, 1)} className="w-8 h-8 flex items-center justify-center text-stone-600 hover:bg-white rounded-md transition-colors shadow-sm"><Plus size={14}/></button>
                              </div>
                              <span className="font-bold text-lg">₹{item.line_total}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Checkout Panel */}
                <div className="w-full lg:w-[420px] shrink-0">
                  <div className="bg-white rounded-3xl border border-stone-200 p-8 sticky top-28 shadow-xl shadow-stone-200/50">
                    <h3 className="text-xl font-bold mb-6">Order Summary</h3>
                    
                    <div className="space-y-4 text-sm font-medium text-stone-500 border-b border-stone-100 pb-6 mb-6">
                      <div className="flex justify-between"><span>Subtotal</span><span className="text-stone-900">₹{subtotal}</span></div>
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        {hasItems && shippingEstimate ? (
                          <span className={shippingEstimate.free_delivery ? "text-green-600" : "text-stone-900"}>
                            {shippingEstimate.free_delivery ? "Free" : `₹${shippingEstimate.shipping_charge}`}
                          </span>
                        ) : hasItems ? (
                          <span className="text-stone-400 italic">Enter details to estimate</span>
                        ) : (
                          <span className="text-stone-400 italic">Add items to estimate</span>
                        )}
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-orange-600">
                          <span>Discount ({couponApplied})</span>
                          <span>-₹{discountAmount}</span>
                        </div>
                      )}
                      {loading.cart && (
                        <div className="text-xs text-stone-400 italic">Recalculating discount...</div>
                      )}
                    </div>
                    
                    <div className="mb-6">
                      {couponApplied ? (
                        <div className="flex items-center justify-between p-3.5 bg-green-50 border border-green-200 rounded-xl">
                          <span className="font-semibold text-green-700">{couponApplied.toUpperCase()} Applied</span>
                          <button onClick={handleRemoveCoupon} className="text-green-700 hover:text-green-900 text-sm font-bold bg-green-200/50 px-3 py-1.5 rounded-lg transition-colors">Remove</button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Input placeholder="Coupon Code" value={couponCode} onChange={e => setCouponCode(e.target.value)} className="flex-1" />
                          <button onClick={handleApplyCoupon} className="px-5 py-3.5 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition-colors">Apply</button>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-end mb-8">
                      <span className="text-stone-500 font-semibold">Total</span>
                      <span className="text-3xl font-bold text-stone-900">₹{total}</span>
                    </div>

                    <div className="space-y-4 mb-8">
                      <h4 className="font-semibold text-stone-900 mb-2">Delivery Details</h4>
                      <Input icon={Mail} placeholder="Email Address" type="email" value={userEmail} onChange={e => setUserEmail(e.target.value)} />
                      <Input icon={User} placeholder="Full Name" value={address.name} onChange={e => setAddress({...address, name: e.target.value})} />
                      <Input icon={Phone} placeholder="Phone Number" value={address.mobile} onChange={e => setAddress({...address, mobile: e.target.value})} />
                      <Input icon={Home} placeholder="Full Address" value={address.address_line} onChange={e => setAddress({...address, address_line: e.target.value})} />
                      <div className="flex gap-3">
                        <Input icon={MapPin} placeholder="City" value={address.city} onChange={e => setAddress({...address, city: e.target.value})} />
                        {states.length > 0 ? (
                          <select 
                            className="flex-1 w-full border border-stone-200 bg-white rounded-xl px-3 py-3.5 focus:border-stone-900 focus:ring-1 focus:ring-stone-900 outline-none transition-all placeholder-stone-400 font-medium"
                            value={address.state} 
                            onChange={e => setAddress({...address, state: e.target.value})}
                          >
                            <option value="">Select State</option>
                            {states.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        ) : (
                          <Input placeholder="State" value={address.state} onChange={e => setAddress({...address, state: e.target.value})} />
                        )}
                      </div>
                      <div className="flex gap-3">
                        {countries.length > 0 ? (
                          <select 
                            className="flex-1 w-full border border-stone-200 bg-white rounded-xl px-3 py-3.5 focus:border-stone-900 focus:ring-1 focus:ring-stone-900 outline-none transition-all placeholder-stone-400 font-medium"
                            value={address.country} 
                            onChange={e => setAddress({...address, country: e.target.value, state: ""})}
                          >
                            <option value="">Select Country</option>
                            {countries.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        ) : (
                          <Input placeholder="Country" value={address.country} onChange={e => setAddress({...address, country: e.target.value})} />
                        )}
                        <Input placeholder="PIN Code" value={address.pincode} onChange={e => setAddress({...address, pincode: e.target.value})} />
                      </div>
                    </div>

                    <button 
                      onClick={handleCheckout} 
                      disabled={loading.checkout || !cart?.items?.length}
                      className="w-full py-4 bg-orange-600 hover:bg-orange-700 disabled:bg-stone-300 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-orange-600/30 disabled:shadow-none flex justify-center items-center gap-2"
                    >
                      {loading.checkout ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Pay Securely <PaymentIcon size={18}/></>}
                    </button>
                    
                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-stone-400 mt-6">
                      <ShieldCheck size={14} /> 256-bit Secure Encryption
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === "orders" && (
            <motion.div key="orders" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Order History</h2>
              <div className="space-y-6">
                {loading.orders ? (
                  <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-stone-200 border-t-stone-800 rounded-full animate-spin" /></div>
                ) : orders.length > 0 ? (
                  orders.map((order, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col gap-6 hover:shadow-md transition-shadow">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-4">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center text-stone-500">
                            <Package size={24} />
                          </div>
                          <div>
                            <p className="font-bold text-stone-900 mb-1">Order #{order.id?.slice(-6).toUpperCase() || 'N/A'}</p>
                            <p className="text-sm text-stone-500">{order.shipping_address?.name || 'Guest User'} • {new Date(order.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className="text-xs text-stone-400 font-semibold uppercase tracking-wider mb-1">Status</p>
                            <span className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-200/50">
                              {order.order_status || 'Processing'}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-stone-400 font-semibold uppercase tracking-wider mb-1">Total</p>
                            <p className="font-bold text-lg text-stone-900">₹{order.grand_total}</p>
                          </div>
                          <button 
                            onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                            className="p-2 rounded-lg bg-stone-50 hover:bg-stone-100 text-stone-500 transition-colors"
                          >
                            <ChevronRight className={`transition-transform duration-300 ${expandedOrder === order.id ? 'rotate-90' : ''}`} size={20} />
                          </button>
                        </div>
                      </div>
                      
                      {/* Expanded Order Items */}
                      <AnimatePresence>
                        {expandedOrder === order.id && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }} 
                            animate={{ height: "auto", opacity: 1 }} 
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden border-t border-stone-100 pt-4 mt-2"
                          >
                            <h4 className="font-semibold text-stone-900 mb-4">Items Ordered</h4>
                            <div className="space-y-3">
                              {order.items?.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center bg-stone-50 p-3 rounded-xl border border-stone-100">
                                  <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-white shrink-0">
                                      <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                      <p className="font-semibold text-stone-900 text-sm">{item.product_name}</p>
                                      <p className="text-xs text-stone-500">{item.weight} × {item.quantity}</p>
                                    </div>
                                  </div>
                                  <span className="font-bold text-stone-900 text-sm">₹{item.price * item.quantity}</span>
                                </div>
                              ))}
                            </div>
                            
                            {order.discount_amount > 0 && (
                              <div className="mt-4 flex justify-between items-center text-sm font-semibold text-orange-600 bg-orange-50 p-3 rounded-xl">
                                <span>Discount Applied</span>
                                <span>-₹{order.discount_amount}</span>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-3xl border border-stone-200 p-20 flex flex-col items-center text-center">
                    <Package size={48} className="text-stone-300 mb-4" />
                    <h3 className="text-xl font-bold mb-2">No orders found</h3>
                    <p className="text-stone-500">When you place orders, they will appear here.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
        :root {
          --brand-ink: #2a2420;
          --brand-muted: #7a6f67;
          --brand-accent: #c89b6a;
          --brand-accent-dark: #a27246;
          --brand-paper: #faf5ee;
          --brand-card: #ffffff;
        }
        body { font-family: 'Manrope', sans-serif; background: var(--brand-paper); color: var(--brand-ink); }

        .store-hero {
          display: grid;
          grid-template-columns: minmax(300px, 1.1fr) minmax(280px, 0.9fr);
          gap: 2rem;
          padding: 2.5rem 0 3.5rem;
        }
        .hero-copy {
          display: flex; flex-direction: column; gap: 1rem;
        }
        .hero-kicker {
          align-self: flex-start;
          background: rgba(229,138,42,0.12);
          color: var(--brand-accent-dark);
          padding: 0.4rem 0.9rem;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .hero-title {
          font-family: 'Fraunces', serif;
          font-size: clamp(3rem, 4.5vw, 4.6rem);
          color: var(--brand-ink);
        }
        .hero-sub { color: var(--brand-muted); font-size: 1.05rem; max-width: 520px; }
        .hero-search {
          position: relative; max-width: 520px; width: 100%;
        }
        .hero-search-icon { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #9ca3af; }
        .hero-input {
          width: 100%; padding: 0.95rem 1rem 0.95rem 2.8rem; border-radius: 999px;
          border: 1px solid rgba(15,23,42,0.08); background: var(--brand-card);
          font-size: 1rem; box-shadow: 0 18px 40px rgba(15,23,42,0.08);
        }
        .hero-panel {
          background: linear-gradient(140deg, #3b2f2a, #1f1815);
          border-radius: 2rem; color: #fff; padding: 2rem;
          box-shadow: 0 25px 50px rgba(59,47,42,0.25);
        }
        .hero-panel-inner h3 { font-size: 1.4rem; font-weight: 700; margin-bottom: 0.5rem; }
        .hero-panel-inner p { color: rgba(255,255,255,0.7); }
        .hero-badge {
          display: inline-flex; background: rgba(229,138,42,0.2); color: #fcd34d;
          padding: 0.25rem 0.6rem; border-radius: 0.6rem; font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
        }
        .hero-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; margin-top: 1.5rem; }
        .hero-metrics span { font-size: 1.2rem; font-weight: 800; display: block; }
        .hero-metrics small { color: rgba(255,255,255,0.6); font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em; }

        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }
        .product-card {
          background: var(--brand-card);
          border-radius: 1.9rem;
          border: 1px solid rgba(42,36,32,0.08);
          box-shadow: 0 14px 34px rgba(42,36,32,0.08);
          overflow: hidden;
          display: flex; flex-direction: column;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .product-card:hover { transform: translateY(-5px); box-shadow: 0 22px 45px rgba(42,36,32,0.16); }
        .product-media { position: relative; aspect-ratio: 1/1; background: #f3f4f6; }
        .product-chip {
          position: absolute; top: 14px; left: 14px;
          background: rgba(255,255,255,0.92); padding: 0.35rem 0.8rem; border-radius: 999px;
          font-size: 0.68rem; font-weight: 700; text-transform: uppercase; color: #2a2420;
          box-shadow: 0 8px 20px rgba(42,36,32,0.12);
        }
        .product-body { padding: 1rem 1.25rem 1.3rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .product-title { font-weight: 800; color: var(--brand-ink); font-family: 'Fraunces', serif; }
        .product-desc { color: var(--brand-muted); font-size: 0.9rem; line-height: 1.4; }
        .product-rating { display: flex; align-items: center; gap: 0.4rem; color: var(--brand-accent-dark); font-weight: 700; font-size: 0.85rem; }
        .product-rating span { color: var(--brand-muted); font-weight: 600; }
        .variant-row { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .variant-pill {
          padding: 0.3rem 0.7rem; border-radius: 999px; border: 1px solid rgba(42,36,32,0.1);
          font-size: 0.75rem; font-weight: 700; color: #7a6f67; background: #fff;
        }
        .variant-pill.active { border-color: rgba(200,155,106,0.7); color: var(--brand-accent-dark); background: rgba(200,155,106,0.15); }
        .price-row { display: flex; align-items: center; justify-content: space-between; }
        .price-tag { font-size: 1.25rem; font-weight: 800; color: #2a2420; }
        .add-btn {
          padding: 0.6rem 0.95rem; border-radius: 999px; border: none; background: var(--brand-accent);
          color: #fff; font-weight: 700; display: inline-flex; align-items: center; gap: 0.35rem;
          box-shadow: 0 14px 28px rgba(200,155,106,0.35);
        }

        .quickview-backdrop {
          position: fixed; inset: 0; background: rgba(15,23,42,0.45); display: flex; align-items: center; justify-content: center; z-index: 100;
          padding: 1.5rem;
        }
        .quickview-panel {
          background: #fff; border-radius: 1.5rem; padding: 1.5rem; max-width: 860px; width: 100%; max-height: 90vh; overflow-y: auto;
          box-shadow: 0 30px 60px rgba(15,23,42,0.2);
        }
        .quickview-loading { padding: 2rem; text-align: center; color: #6b7280; font-weight: 600; }
        .quickview-grid {
          display: grid; grid-template-columns: minmax(260px, 1fr) minmax(260px, 1fr); gap: 1.5rem;
        }
        .quickview-gallery { display: flex; flex-direction: column; gap: 0.75rem; }
        .quickview-main {
          aspect-ratio: 1/1; border-radius: 1rem; overflow: hidden; background: #f3f4f6; display: flex; align-items: center; justify-content: center;
        }
        .quickview-thumbs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .quickview-thumb { border: 2px solid transparent; border-radius: 0.7rem; overflow: hidden; height: 64px; width: 64px; }
        .quickview-thumb.active { border-color: var(--brand-accent); }
        .quickview-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .quickview-info { display: flex; flex-direction: column; gap: 1rem; }
        .quickview-head h2 { margin: 0.4rem 0 0.3rem; font-size: 1.6rem; }
        .quickview-head p { color: var(--brand-muted); }
        .quickview-rating { display: flex; align-items: center; gap: 0.5rem; }
        .rating-number { font-weight: 800; color: var(--brand-accent-dark); }
        .rating-stars { display: flex; gap: 2px; }
        .rating-count { color: #9ca3af; font-size: 0.85rem; }
        .quickview-actions { display: flex; align-items: center; justify-content: space-between; }
        .quickview-reviews h4 { margin: 0 0 0.5rem; font-weight: 800; }
        .quickview-review-list { display: grid; gap: 0.5rem; }
        .quickview-review {
          display: flex; justify-content: space-between; align-items: center; padding: 0.6rem 0.75rem;
          border: 1px solid rgba(15,23,42,0.06); border-radius: 0.75rem; font-size: 0.9rem;
        }
        .quickview-review span { color: #9ca3af; font-size: 0.8rem; display: block; }
        .quickview-empty { color: #9ca3af; }

        @media (max-width: 900px) {
          .store-hero { grid-template-columns: 1fr; }
          .quickview-grid { grid-template-columns: 1fr; }
        }
        
        /* Custom Scrollbar */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}

// Subcomponents
function NavTab({ children, active, onClick }) {
  return (
    <button 
      onClick={onClick} 
      className={`px-5 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
        active 
          ? "bg-white text-stone-900 shadow-sm" 
          : "text-stone-500 hover:text-stone-900 hover:bg-white/50"
      }`}
    >
      {children}
    </button>
  );
}

function Input({ icon: Icon, className = "", ...props }) {
  return (
    <div className={`relative ${className}`}>
      {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />}
      <input 
        {...props} 
        className={`w-full ${Icon ? 'pl-11' : 'pl-4'} pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium text-stone-900 placeholder:text-stone-400`}
      />
    </div>
  );
}

function PremiumProductCard({ product, onAdd, onOpen }) {
  const [variantIdx, setVariantIdx] = useState(0);
  const variant = product.pricing?.[variantIdx] || { weight: "N/A", price: 0 };
  const preview = product.description || "";
  const shortPreview = preview.length > 90 ? `${preview.slice(0, 90)}...` : preview;
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const reviewCount = Number.isFinite(product.review_count)
    ? Number(product.review_count)
    : reviews.length;
  const avgRating = Number.isFinite(product.avg_rating)
    ? Number(product.avg_rating)
    : reviewCount
      ? Math.round((reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviewCount) * 10) / 10
      : null;

  return (
    <div className="product-card" onClick={() => onOpen?.(product.id || product._id)}>
      <div className="product-media">
        {product.images_url?.[0] ? (
          <img src={product.images_url[0]} alt={product.product_name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-300"><ShoppingBag size={48} /></div>
        )}
        <span className="product-chip">{product.business_type}</span>
      </div>

      <div className="product-body">
        <div className="product-title">{product.product_name}</div>
        {avgRating !== null && (
          <div className="product-rating">
            <strong>★ {avgRating.toFixed(1)}</strong>
            <span>({reviewCount})</span>
          </div>
        )}
        <div className="product-desc">{shortPreview || ""}</div>

        <div className="variant-row">
          {product.pricing?.slice(0, 4).map((p, i) => (
            <button
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                setVariantIdx(i);
              }}
              className={`variant-pill ${variantIdx === i ? "active" : ""}`}
            >
              {p.weight}
            </button>
          ))}
        </div>

        <div className="price-row">
          <span className="price-tag">₹{variant.price}</span>
          <button
            className="add-btn"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(product, variant);
            }}
          >
            <Plus size={16} /> Add
          </button>
        </div>
      </div>
    </div>
  );
}

function QuickViewContent({ product, onAdd }) {
  const [variantIdx, setVariantIdx] = useState(0);
  const variant = product.pricing?.[variantIdx] || { weight: "N/A", price: 0 };
  const images = product.images_url || [];
  const [activeImg, setActiveImg] = useState(0);
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const reviewCount = Number.isFinite(product.review_count)
    ? Number(product.review_count)
    : reviews.length;
  const avgRating = Number.isFinite(product.avg_rating)
    ? Number(product.avg_rating)
    : reviewCount
      ? Math.round((reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviewCount) * 10) / 10
      : 0;
  const filledStars = Math.round(avgRating);

  return (
    <div className="quickview-grid">
      <div className="quickview-gallery">
        <div className="quickview-main">
          {images[activeImg] ? (
            <img src={images[activeImg]} alt={product.product_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ fontSize: "3rem", color: "#cbd5f5" }}>🍱</div>
          )}
        </div>
        {images.length > 1 && (
          <div className="quickview-thumbs">
            {images.map((img, idx) => (
              <button
                key={idx}
                className={`quickview-thumb ${idx === activeImg ? "active" : ""}`}
                onClick={() => setActiveImg(idx)}
              >
                <img src={img} alt={`thumb-${idx}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="quickview-info">
        <div className="quickview-head">
          <span className="product-chip">{product.business_type}</span>
          <h2>{product.product_name}</h2>
          <p>{product.description || "No description available."}</p>
        </div>

        <div className="quickview-rating">
          <div className="rating-number">{avgRating.toFixed(1)}</div>
          <div className="rating-stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} style={{ color: i < filledStars ? "#e58a2a" : "#d1d5db" }}>
                {i < filledStars ? "★" : "☆"}
              </span>
            ))}
          </div>
          <span className="rating-count">({reviewCount})</span>
        </div>

        <div className="variant-row">
          {product.pricing?.map((p, i) => (
            <button key={i} className={`variant-pill ${variantIdx === i ? "active" : ""}`} onClick={() => setVariantIdx(i)}>
              {p.weight}
            </button>
          ))}
        </div>

        <div className="quickview-actions">
          <div className="price-tag">₹{variant.price}</div>
          <button className="add-btn" onClick={() => onAdd(product, variant)}>
            <Plus size={16} /> Add to Cart
          </button>
        </div>

        <div className="quickview-reviews">
          <h4>Reviews</h4>
          {reviewCount === 0 ? (
            <div className="quickview-empty">No reviews yet.</div>
          ) : (
            <div className="quickview-review-list">
              {reviews.slice(0, 3).map((r) => (
                <div key={r.id || r._id} className="quickview-review">
                  <div>
                    <strong>{r.review_title || "Review"}</strong>
                    <span>{r.display_name || "Anonymous"}</span>
                  </div>
                  <span>★ {Number(r.rating) || 0}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
