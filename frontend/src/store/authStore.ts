import type { User } from "@/types/api.types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  user: User | null;
}

interface AuthActions {
  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    { name: "auth-storage" }
  )
);

// Selectors
export const useUser = () => useAuthStore((state) => state.user);

export const useIsAuthenticated = () =>
  useAuthStore((state) => !!state.user);

export const useSetUser = () => useAuthStore((state) => state.setUser);

export const useClearUser = () => useAuthStore((state) => state.clearUser);
