import type { ISODateString } from "./common";
import type { User } from "./user";

/** Public profile of the signed-in user. Never contains credentials or tokens. */
export type AuthUser = Pick<User, "id" | "name" | "email" | "role" | "title" | "avatarUrl">;

export type AuthMode = "demo" | "server";

export interface AuthSession {
  user: AuthUser;
  issuedAt: ISODateString;
  expiresAt: ISODateString;
  /** "Remember me": survives browser restarts and lasts longer. */
  remember: boolean;
  mode: AuthMode;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember: boolean;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  password: string;
}

export interface PasswordResetRequestResult {
  /** Demo mode only: the reset link that a real backend would email. */
  demoResetUrl?: string;
}

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

/** Why the user ended up on the login page. */
export type SignOutReason = "signed-out" | "expired" | "unauthorized";
