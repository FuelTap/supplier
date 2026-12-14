import type { Metadata } from "next";
import PasswordResetSessionPage from "@/components/admin/auth/PasswordResetSessionPage";

export const metadata: Metadata = { title: "Reset Password | FuelTap Supplier" };

export default function AdminResetPasswordPage() {
  return <PasswordResetSessionPage step="password" />;
}
