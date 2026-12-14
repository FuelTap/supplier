"use client";

import { useRouter } from "next/navigation";
import PasswordResetRequestForm from "./PasswordResetRequestForm";
import { startResetSession } from "./passwordResetSession";

export default function AdminForgotPassword() {
  const router = useRouter();

  return <PasswordResetRequestForm onSent={(email) => {
    startResetSession(email);
    router.push("/verify-email");
  }} />;
}
