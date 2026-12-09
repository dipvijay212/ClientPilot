"use client";

import { FlaskConical } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { appConfig } from "@/config";

/** Makes it explicit that authentication is simulated. */
export function DemoModeNotice({ onUseCredentials }: { onUseCredentials?: () => void }) {
  const { email, password } = appConfig.auth.demoCredentials;
  if (!appConfig.api.useMock) return null;
  return (
    <Alert
      tone="info"
      icon={FlaskConical}
      title="Demo mode — authentication is simulated"
      action={
        onUseCredentials && (
          <Button variant="outline" size="xs" onClick={onUseCredentials}>
            Fill in demo credentials
          </Button>
        )
      }
    >
      <p>No real accounts exist yet. Sign in with:</p>
      <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 font-mono text-xs text-foreground">
        <dt className="text-muted-foreground">Email</dt>
        <dd className="select-all">{email}</dd>
        <dt className="text-muted-foreground">Password</dt>
        <dd className="select-all">{password}</dd>
      </dl>
    </Alert>
  );
}
