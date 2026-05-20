import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { API_BASE } from "@/lib/apiConfig";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isHydrated: false,
      setHydrated: () => set({ isHydrated: true }),
      getAdminId: () => {
        const { user, token } = get();
        const fromUser = user?.admin_id || user?.id || user?._id;
        if (fromUser) return fromUser;

        if (!token || token.split(".").length !== 3) return null;
        try {
          const payload = token.split(".")[1];
          const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
          const decoded = JSON.parse(atob(normalized));
          return decoded?.admin_id || decoded?.id || decoded?.sub || null;
        } catch (err) {
          return null;
        }
      },
      
      login: async (username, password) => {
        const fd = new URLSearchParams();
        fd.append("username", username);
        fd.append("password", password);

        const res = await fetch(`${API_BASE}/admin-registration/login`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: fd.toString(),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || "Login failed");
        }

        const data = await res.json();
        set({ token: data.access_token, user: data.admin });
        return data;
      },

      logout: () => {
        set({ token: null, user: null });
      },

      refreshToken: async () => {
        const currentToken = get().token;
        if (!currentToken) return false;
        
        try {
          const res = await fetch(`${API_BASE}/admin-registration/refresh`, {
            method: "POST",
            headers: { Authorization: `Bearer ${currentToken}` },
          });
          if (res.ok) {
            const data = await res.json();
            if (data.access_token) {
              set({ token: data.access_token });
              return true;
            }
          }
          get().logout();
          return false;
        } catch (err) {
          console.error("Auto refresh failed", err);
          return false;
        }
      }
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) state.setHydrated();
      },
    }
  )
);
