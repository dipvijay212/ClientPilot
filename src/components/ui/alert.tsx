import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  info: { className: "border-info/25 bg-info/5", iconClass: "text-info", icon: Info },
  success: { className: "border-success/25 bg-success/5", iconClass: "text-success", icon: CircleCheck },
  warning: { className: "border-warning/30 bg-warning/5", iconClass: "text-warning", icon: TriangleAlert },
  danger: { className: "border-danger/25 bg-danger/5", iconClass: "text-danger", icon: CircleAlert },
} as const;

export interface AlertProps {
  tone?: keyof typeof tones;
  title?: ReactNode;
  children?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}

/** Inline message. Warning/danger are announced immediately (role="alert"). */
export function Alert({ tone = "info", title, children, icon, action, className }: AlertProps) {
  const config = tones[tone];
  const Icon = icon ?? config.icon;
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-lg border px-4 py-3 text-sm", config.className, className)}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", config.iconClass)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-medium text-foreground">{title}</p>}
        {children && <div className={cn("text-muted-foreground", title && "mt-1")}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
