"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export function AuthProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { token, isHydrated, refreshToken, logout } = useAuthStore();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Setup auto-refresh on mount or token change
  useEffect(() => {
    if (!token) return;

    // Refresh token every 25 minutes (token expires in 30 mins)
    const interval = setInterval(() => {
      refreshToken();
    }, 25 * 60 * 1000); // 25 minutes

    return () => clearInterval(interval);
  }, [token, refreshToken]);

  // Route protection
  useEffect(() => {
    if (!isHydrated || !hasMounted) return;
    
    const isLoginPage = pathname === "/login";
    
    if (!token && !isLoginPage) {
      router.push("/login");
    } else if (token && isLoginPage) {
      router.push("/products");
    }
  }, [token, isHydrated, pathname, router, hasMounted]);

  // Avoid hydratation mismatch by not rendering until hydrated
  if (!isHydrated || !hasMounted) return null;

  return <>{children}</>;
}
