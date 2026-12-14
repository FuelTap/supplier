"use client";

import { useEffect, useState, useTransition } from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { primaryPillClass } from "@/components/admin/ui/PillInput";
import { requestPasswordReset } from "@/lib/server/admin/auth";
import StepHeading from "./AuthStepHeading";
import BackToLogin from "./BackToLogin";

export default function PasswordResetCodeForm({
  email, code, resendAt, onCodeChange, onResent, onContinue,
}: {
  email: string;
  code: string;
  resendAt: number;
  onCodeChange: (code: string) => void;
  onResent: () => void;
  onContinue: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));

  useEffect(() => {
    if (!secondsLeft) return;
    const timer = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, now]);

  function resend() {
    if (secondsLeft || pending) return;
    setError("");
    startTransition(async () => {
      try {
        const result = await requestPasswordReset(email);
        if (!result.success) return setError(result.message);
        onResent();
        setNow(Date.now());
      } catch {
        setError("Couldn’t resend the code. Please try again.");
      }
    });
  }

  const remaining = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  return (
    <>
      <StepHeading title="Verify your email address" text="Enter the one-time code sent to your email." />
      <form method="post" className="mt-10 space-y-4" onSubmit={(event) => {
        event.preventDefault();
        if (/^\d{6}$/.test(code) && !pending) onContinue();
      }}>
        <InputOTP maxLength={6} value={code} onChange={(value) => onCodeChange(value.replace(/\D/g, ""))}
          inputMode="numeric" autoComplete="one-time-code" aria-label="Password reset code"
          disabled={pending} containerClassName="justify-center">
          <InputOTPGroup>
            {Array.from({ length: 6 }, (_, index) => (
              <InputOTPSlot key={index} index={index} className="h-12 w-10 bg-white text-base sm:w-12" />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <div className="flex items-center justify-center gap-2 text-sm">
          {secondsLeft > 0 && <span className="tabular-nums">{remaining}</span>}
          <button type="button" onClick={resend} disabled={secondsLeft > 0 || pending}
            className="text-primary-500 disabled:cursor-not-allowed disabled:opacity-50">
            {pending ? "Sending…" : "Resend"}
          </button>
        </div>
        {error && <p role="alert" className="text-error text-sm">{error}</p>}
        <p className="text-grey-800 text-center text-sm">FuelTap checks your code when you save your new password.</p>
        <button type="submit" disabled={code.length !== 6 || pending} className={primaryPillClass}>Continue</button>
      </form>
      <BackToLogin />
    </>
  );
}
