import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { API_BASE } from "@/lib/apiConfig";

export const useUserAuthStore = create(
  persist(
    (set, get) => ({
      userToken: null,
      userProfile: null,
      isUserHydrated: false,
      setUserHydrated: () => set({ isUserHydrated: true }),

      requestOtp: async (email) => {
        const res = await fetch(
          `${API_BASE}/user-login/request-otp?email=${encodeURIComponent(email)}`,
          { method: "POST" }
        );
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || "Failed to request OTP");
        }
        return res.json().catch(() => ({}));
      },

      verifyOtp: async (email, otp) => {
        const res = await fetch(
          `${API_BASE}/user-login/verify-otp?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`,
          { method: "POST" }
        );
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || "OTP verification failed");
        }
        const data = await res.json();
        set({ userToken: data.access_token });
        return data;
      },

      fetchProfile: async () => {
        const token = get().userToken;
        if (!token) return null;
        const res = await fetch(`${API_BASE}/user-login/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || "Failed to fetch profile");
        }
        const data = await res.json();
        set({ userProfile: data });
        return data;
      },

      logoutUser: () => set({ userToken: null, userProfile: null }),
    }),
    {
      name: "user-auth-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) state.setUserHydrated();
      },
    }
  )
);
