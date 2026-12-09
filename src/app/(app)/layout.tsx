import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard, SessionMonitor } from "@/features/auth";

/** Protected area: every route in (app) requires a signed-in session. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
      <SessionMonitor />
    </AuthGuard>
  );
}
