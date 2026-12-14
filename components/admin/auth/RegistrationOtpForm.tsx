"use client";

import { useState, useTransition } from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { outlinePillClass, primaryPillClass } from "@/components/admin/ui/PillInput";
import { verifySupplierRegistration } from "@/lib/server/admin/registration";
import StepHeading from "./AuthStepHeading";

export default function RegistrationOtpForm({ email, onVerified, onBack }: {
  email: string;
  onVerified: () => void;
  onBack: () => void;
}) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <>
      <StepHeading title="Verify your email address" text={`Enter the six-digit code sent to ${email}.`} />
      <form method="post" className="mt-8 space-y-5" onSubmit={(event) => {
        event.preventDefault();
        if (pending || otp.length !== 6) return;
        setError("");
        startTransition(async () => {
          try {
            const result = await verifySupplierRegistration({ email, otp });
            if (result.success) onVerified();
            else setError(result.message);
          } catch {
            setError("Couldn’t verify the code. Please try again.");
          }
        });
      }}>
        <InputOTP maxLength={6} value={otp} onChange={(value) => setOtp(value.replace(/\D/g, ""))}
          inputMode="numeric" autoComplete="one-time-code" aria-label="Verification code"
          disabled={pending} containerClassName="justify-center">
          <InputOTPGroup>
            {Array.from({ length: 6 }, (_, index) => (
              <InputOTPSlot key={index} index={index} className="h-12 w-10 bg-white text-base sm:w-12" />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {error && <p className="text-error text-sm" role="alert">{error}</p>}
        <button type="submit" disabled={pending || otp.length !== 6} className={primaryPillClass}>
          {pending ? "Verifying…" : "Verify"}
        </button>
        <button type="button" disabled={pending} onClick={onBack} className={outlinePillClass}>
          Back to registration
        </button>
      </form>
    </>
  );
}
