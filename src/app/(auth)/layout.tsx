import { AuthSplitLayout, GuestGuard } from "@/features/auth";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <GuestGuard>
      <AuthSplitLayout>{children}</AuthSplitLayout>
    </GuestGuard>
  );
}
