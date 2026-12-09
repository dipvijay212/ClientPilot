"use client";

import { create } from "zustand";
import { authService } from "@/features/auth/services/auth.service";
import type { ApiResult, AuthSession, AuthStatus, LoginCredentials, SignOutReason } from "@/types";

interface AuthState {
  status: AuthStatus;
  session: AuthSession | null;
  initialized: boolean;
  /** Why the last sign-out happened; read by the route guard to build the login URL. */
  signOutReason: SignOutReason | null;
  /** Load the current session once (idempotent). */
  initialize: () => Promise<void>;
  /** Re-read the session (e.g. another tab signed in or out). */
  sync: () => Promise<void>;
  login: (credentials: LoginCredentials) => Promise<ApiResult<AuthSession>>;
  logout: (reason?: SignOutReason) => Promise<void>;
  refresh: () => Promise<boolean>;
  /** Local sign-out when the session is found to be expired. */
  expire: () => Promise<void>;
}

let initializing: Promise<void> | null = null;

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: "loading",
  session: null,
  initialized: false,
  signOutReason: null,

  initialize: () => {
    if (get().initialized) return Promise.resolve();
    initializing ??= get()
      .sync()
      .finally(() => {
        initializing = null;
      });
    return initializing;
  },

  sync: async () => {
    const result = await authService.getSession();
    const session = result.ok ? result.data : null;
    set({ session, status: session ? "authenticated" : "unauthenticated", initialized: true });
  },

  login: async (credentials) => {
    const result = await authService.login(credentials);
    if (result.ok) set({ session: result.data, status: "authenticated", initialized: true, signOutReason: null });
    return result;
  },

  logout: async (reason = "signed-out") => {
    await authService.logout();
    set({ session: null, status: "unauthenticated", signOutReason: reason });
  },

  refresh: async () => {
    const result = await authService.refreshSession();
    if (result.ok) {
      set({ session: result.data, status: "authenticated" });
      return true;
    }
    set({ session: null, status: "unauthenticated", signOutReason: "expired" });
    return false;
  },

  expire: async () => {
    await authService.logout();
    set({ session: null, status: "unauthenticated", signOutReason: "expired" });
  },
}));
