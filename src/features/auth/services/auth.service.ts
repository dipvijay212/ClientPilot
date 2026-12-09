import { appConfig } from "@/config";
import type {
  ApiResult,
  AuthSession,
  LoginCredentials,
  PasswordResetConfirm,
  PasswordResetRequest,
  PasswordResetRequestResult,
} from "@/types";
import { createHttpAuthService } from "./http-auth.service";
import { createMockAuthService } from "./mock-auth.service";

/**
 * Authentication contract. The UI depends only on this interface.
 *
 * - Mock (demo) implementation: checks the public demo credentials and keeps a
 *   session *descriptor* (user profile + expiry, no password, no token) in
 *   Web Storage.
 * - HTTP implementation: for the future backend. Credentials are posted once,
 *   the backend sets an httpOnly, Secure, SameSite cookie and every request
 *   sends it with `credentials: "include"`. The frontend never sees a token.
 */
export interface AuthService {
  readonly mode: AuthSession["mode"];
  login(credentials: LoginCredentials): Promise<ApiResult<AuthSession>>;
  logout(): Promise<ApiResult<null>>;
  /** Current session, or null when signed out or expired. */
  getSession(): Promise<ApiResult<AuthSession | null>>;
  /** Extend the session (sliding expiry / "Stay signed in"). */
  refreshSession(): Promise<ApiResult<AuthSession>>;
  requestPasswordReset(request: PasswordResetRequest): Promise<ApiResult<PasswordResetRequestResult>>;
  resetPassword(confirm: PasswordResetConfirm): Promise<ApiResult<null>>;
}

export const authService: AuthService = appConfig.api.useMock ? createMockAuthService() : createHttpAuthService();
