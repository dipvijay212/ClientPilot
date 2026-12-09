import { httpClient } from "@/services/api/http-client";
import { fail, ok } from "@/services/api/result";
import type { AuthSession, AuthUser, PasswordResetRequestResult } from "@/types";
import type { AuthService } from "./auth.service";

interface SessionResponse {
  user: AuthUser;
  issuedAt: string;
  expiresAt: string;
  remember: boolean;
}

const toSession = (response: SessionResponse): AuthSession => ({ ...response, mode: "server" });

/**
 * Cookie-based auth for the future backend. Expected endpoints:
 *
 *   POST /auth/login            { email, password, remember } → SessionResponse + Set-Cookie (httpOnly, Secure, SameSite=Lax)
 *   POST /auth/logout           → clears the cookie
 *   GET  /auth/session          → SessionResponse | 401
 *   POST /auth/refresh          → SessionResponse (rotates the cookie)
 *   POST /auth/forgot-password  { email } → 202 (same response for unknown emails)
 *   POST /auth/reset-password   { token, password } → 204
 *
 * httpClient sends `credentials: "include"`; the token never reaches JS.
 * Add CSRF protection (e.g. double-submit header) when the backend defines it.
 */
export function createHttpAuthService(): AuthService {
  return {
    mode: "server",

    async login(credentials) {
      const result = await httpClient.post<SessionResponse>("/auth/login", credentials);
      if (!result.ok) {
        return result.error.status === 401 ? fail("UNAUTHORIZED", "Invalid email or password.", { status: 401 }) : result;
      }
      return ok(toSession(result.data));
    },

    async logout() {
      const result = await httpClient.post<null>("/auth/logout");
      return result.ok ? ok(null) : result;
    },

    async getSession() {
      const result = await httpClient.get<SessionResponse>("/auth/session");
      if (result.ok) return ok(toSession(result.data));
      return result.error.code === "UNAUTHORIZED" ? ok(null) : result;
    },

    async refreshSession() {
      const result = await httpClient.post<SessionResponse>("/auth/refresh");
      return result.ok ? ok(toSession(result.data)) : result;
    },

    async requestPasswordReset(request) {
      const result = await httpClient.post<null>("/auth/forgot-password", request);
      return result.ok ? ok<PasswordResetRequestResult>({}) : result;
    },

    async resetPassword(confirm) {
      const result = await httpClient.post<null>("/auth/reset-password", confirm);
      return result.ok ? ok(null) : result;
    },
  };
}
