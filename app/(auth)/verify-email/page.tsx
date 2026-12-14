import type { Metadata } from "next";
import PasswordResetSessionPage from "@/components/admin/auth/PasswordResetSessionPage";

export const metadata: Metadata = { title: "Verify Email | FuelTap" };

export default function VerifyEmailPage() {
  return <PasswordResetSessionPage step="code" />;
}
