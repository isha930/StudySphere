import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthResponse, AuthState } from "@/types/auth";

type AuthStore = AuthState & {
  setSession: (session: AuthResponse) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      accessTokenExpiresAtUtc: null,
      refreshToken: null,
      refreshTokenExpiresAtUtc: null,
      user: null,
      isAuthenticated: false,
      setSession: (session) =>
        set({
          accessToken: session.accessToken,
          accessTokenExpiresAtUtc: session.accessTokenExpiresAtUtc,
          refreshToken: session.refreshToken,
          refreshTokenExpiresAtUtc: session.refreshTokenExpiresAtUtc,
          user: session.user,
          isAuthenticated: true,
        }),
      clearSession: () =>
        set({
          accessToken: null,
          accessTokenExpiresAtUtc: null,
          refreshToken: null,
          refreshTokenExpiresAtUtc: null,
          user: null,
          isAuthenticated: false,
        }),
    }),
    { name: "studysphere-auth" }
  )
);
