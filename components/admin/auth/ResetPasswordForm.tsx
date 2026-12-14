"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { resetPassword } from "@/lib/server/admin/auth";
import { passwordSchema, type PasswordInput as PasswordValues } from "@/lib/validators/authSchema";
import { adminToast } from "@/components/admin/ui/AdminToaster";
import PasswordResetSuccess from "./PasswordResetSuccess";
import { FormField, PasswordInput, primaryPillClass } from "@/components/admin/ui/PillInput";
import StepHeading from "./AuthStepHeading";

function showError(description: string) {
  adminToast.add({ description, type: "error" });
}

export default function ResetPasswordForm({
  email,
  otp,
  onSuccess,
}: {
  email: string;
  otp: string;
  onSuccess?: () => void;
}) {
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(data: PasswordValues) {
    setIsSubmitting(true);
    try {
      const result = await resetPassword({ email, otp, ...data });
      if (!result.success) return showError(result.message);
      setDone(true);
      onSuccess?.();
    } catch {
      showError("Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (done) return <PasswordResetSuccess />;

  return (
    <>
      <StepHeading
        title="Reset your password"
        text="Create a new password to access your account"
      />
      <form
        method="post"
        onSubmit={handleSubmit(onSubmit)}
        className="mt-[clamp(1.25rem,6vh,3.5rem)] flex flex-col gap-4"
        noValidate
      >
        <FormField
          label="New Password"
          htmlFor="password"
          error={errors.password?.message}
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Enter a new password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </FormField>
        <FormField
          label="Confirm New Password"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm the new password"
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
        </FormField>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`${primaryPillClass} mt-[clamp(1.25rem,5vh,3rem)]`}
        >
          {isSubmitting ? "Saving…" : "Continue"}
        </button>
      </form>
    </>
  );
}

