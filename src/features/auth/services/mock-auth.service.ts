import { appConfig } from "@/config";
import { sessionStore, storage } from "@/lib/storage";
import { generateId, sleep } from "@/lib/utils";
import { mockCurrentUser } from "@/mocks";
import { fail, ok } from "@/services/api/result";
import type { AuthSession, AuthUser } from "@/types";
import type { AuthService } from "./auth.service";

interface StoredResetToken {
  token: string;
  email: string;
  expiresAt: string;
}

const MINUTE = 60_000;
const RESET_TOKEN_TTL_MINUTES = 15;

const demoUser: AuthUser = {
  id: mockCurrentUser.id,
  name: mockCurrentUser.name,
  email: appConfig.auth.demoCredentials.email,
  role: mockCurrentUser.role,
  title: mockCurrentUser.title,
  avatarUrl: mockCurrentUser.avatarUrl,
};

function ttlMs(remember: boolean): number {
  return remember ? appConfig.auth.rememberMeTtlDays * 24 * 60 * MINUTE : appConfig.auth.sessionTtlMinutes * MINUTE;
}

function isSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AuthSession>;
  return (
    typeof candidate.expiresAt === "string" &&
    typeof candidate.issuedAt === "string" &&
    typeof candidate.remember === "boolean" &&
    typeof candidate.user?.email === "string"
  );
}

/** "Remember me" sessions live in localStorage; others in sessionStorage. */
function readSession(): AuthSession | null {
  const key = appConfig.storageKeys.session;
  const candidate = storage.get<unknown>(key, null) ?? sessionStore.get<unknown>(key, null);
  return isSession(candidate) ? candidate : null;
}

function writeSession(session: AuthSession): void {
  const key = appConfig.storageKeys.session;
  storage.remove(key);
  sessionStore.remove(key);
  (session.remember ? storage : sessionStore).set(key, session);
}

function clearSession(): void {
  storage.remove(appConfig.storageKeys.session);
  sessionStore.remove(appConfig.storageKeys.session);
}

function createSession(remember: boolean): AuthSession {
  const now = Date.now();
  return {
    user: demoUser,
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttlMs(remember)).toISOString(),
    remember,
    mode: "demo",
  };
}

/**
 * DEMO authentication. Not secure and not meant to be: it exists so the UI
 * can be built before the backend. Passwords are compared in memory and are
 * never written to storage.
 */
export function createMockAuthService(): AuthService {
  const delay = () => sleep(Math.max(appConfig.api.mockLatencyMs, 600));

  return {
    mode: "demo",

    async login({ email, password, remember }) {
      await delay();
      const demo = appConfig.auth.demoCredentials;
      if (email.trim().toLowerCase() !== demo.email || password !== demo.password) {
        // Same message for unknown email and wrong password (no account enumeration).
        return fail("UNAUTHORIZED", "Invalid email or password.", { status: 401 });
      }
      const session = createSession(remember);
      writeSession(session);
      return ok(session);
    },

    async logout() {
      clearSession();
      return ok(null);
    },

    async getSession() {
      const session = readSession();
      if (!session) return ok(null);
      if (Date.parse(session.expiresAt) <= Date.now()) {
        clearSession();
        return ok(null);
      }
      return ok(session);
    },

    async refreshSession() {
      await sleep(200);
      const session = readSession();
      if (!session || Date.parse(session.expiresAt) <= Date.now()) {
        clearSession();
        return fail("UNAUTHORIZED", "Your session has expired.", { status: 401 });
      }
      const refreshed: AuthSession = {
        ...session,
        expiresAt: new Date(Date.now() + ttlMs(session.remember)).toISOString(),
      };
      writeSession(refreshed);
      return ok(refreshed);
    },

    async requestPasswordReset({ email }) {
      await delay();
      // A real backend always answers the same way, whether or not the email
      // exists. The demo only creates a usable link for the demo account.
      if (email.trim().toLowerCase() !== appConfig.auth.demoCredentials.email) return ok({});
      const token: StoredResetToken = {
        token: generateId("demo-reset"),
        email: appConfig.auth.demoCredentials.email,
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * MINUTE).toISOString(),
      };
      sessionStore.set(appConfig.storageKeys.passwordReset, token);
      return ok({ demoResetUrl: `/reset-password?token=${encodeURIComponent(token.token)}` });
    },

    async resetPassword({ token }) {
      await delay();
      const stored = sessionStore.get<StoredResetToken | null>(appConfig.storageKeys.passwordReset, null);
      if (!stored || stored.token !== token || Date.parse(stored.expiresAt) <= Date.now()) {
        return fail("VALIDATION_ERROR", "This reset link is invalid or has expired. Request a new one.", { status: 400 });
      }
      // Demo mode: the new password is validated but intentionally discarded;
      // the demo credentials never change and no password is ever stored.
      sessionStore.remove(appConfig.storageKeys.passwordReset);
      clearSession();
      return ok(null);
    },
  };
}
