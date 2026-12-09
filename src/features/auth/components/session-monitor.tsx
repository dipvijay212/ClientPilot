"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { appConfig } from "@/config";
import { useAuthStore } from "@/store/auth.store";

function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * Warns before the session expires and signs out when it does.
 * Mounted inside the protected layout.
 */
export function SessionMonitor() {
  const session = useAuthStore((state) => state.session);
  const refresh = useAuthStore((state) => state.refresh);
  const logout = useAuthStore((state) => state.logout);
  const expire = useAuthStore((state) => state.expire);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [extending, setExtending] = useState(false);

  useEffect(() => {
    if (!session) return;
    const expiresAt = Date.parse(session.expiresAt);
    const tick = () => {
      const remaining = Math.ceil((expiresAt - Date.now()) / 1000);
      if (remaining <= 0) {
        setSecondsLeft(null);
        void expire();
        return;
      }
      setSecondsLeft(remaining <= appConfig.auth.expiryWarningSeconds ? remaining : null);
    };
    const first = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [session, expire]);

  const staySignedIn = async () => {
    setExtending(true);
    const extended = await refresh();
    setExtending(false);
    if (extended) {
      setSecondsLeft(null);
      toast.success("Session extended.");
    }
  };

  const open = secondsLeft !== null;

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) void staySignedIn();
      }}
      title="Your session is about to expire"
      description="For your security, you'll be signed out automatically."
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={() => void logout("signed-out")} disabled={extending}>
            Sign out
          </Button>
          <Button onClick={() => void staySignedIn()} loading={extending} data-autofocus>
            Stay signed in
          </Button>
        </>
      }
    >
      <div className="flex items-center gap-3 rounded-lg bg-warning/10 px-4 py-3 text-sm">
        <Clock className="size-5 shrink-0 text-warning" aria-hidden="true" />
        <p>
          Signing out in{" "}
          <span className="font-semibold text-foreground tabular-nums" aria-live="off">
            {secondsLeft !== null ? formatCountdown(secondsLeft) : "0:00"}
          </span>
        </p>
      </div>
    </Modal>
  );
}
