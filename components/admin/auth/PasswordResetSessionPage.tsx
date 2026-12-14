"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageLoading from "@/components/admin/ui/PageLoading";
import PasswordResetSuccess from "./PasswordResetSuccess";
import PasswordResetCodeForm from "./PasswordResetCodeForm";
import ResetPasswordForm from "./ResetPasswordForm";
import { clearResetSession, saveResetSession, startResetSession, usePasswordResetSession } from "./passwordResetSession";

export default function PasswordResetSessionPage({ step }: { step: "code" | "password" }) {
  const router = useRouter();
  const session = usePasswordResetSession();
  const [done, setDone] = useState(false);

  const redirectTo = session === null
    ? "/forgot-password"
    : session && step === "password" && session.code.length !== 6
      ? "/verify-email"
      : null;

  useEffect(() => {
    if (!done && redirectTo) router.replace(redirectTo);
  }, [done, redirectTo, router]);

  if (done) return <PasswordResetSuccess />;
  if (!session || redirectTo) return <PageLoading />;

  if (step === "code") {
    return <PasswordResetCodeForm
      email={session.email}
      code={session.code}
      resendAt={session.resendAt}
      onCodeChange={(code) => saveResetSession({ ...session, code })}
      onResent={() => startResetSession(session.email)}
      onContinue={() => router.push("/reset-password")}
    />;
  }

  return <ResetPasswordForm email={session.email} otp={session.code}
    onSuccess={() => { setDone(true); clearResetSession(); }} />;
}
