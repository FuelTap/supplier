"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { requestPasswordReset } from "@/lib/server/admin/auth";
import { adminToast } from "@/components/admin/ui/AdminToaster";
import StepHeading from "./AuthStepHeading";
import {
  FormField,
  PillInput,
  primaryPillClass,
} from "@/components/admin/ui/PillInput";

const emailSchema = z.object({
  email: z.string().trim().email({ message: "Please enter a valid email address." }),
});

function showError(message: string) {
  adminToast.add({ description: message, type: "error" });
}

export default function PasswordResetRequestForm({ onSent }: {
  onSent: (email: string) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit({ email }: { email: string }) {
    setIsSubmitting(true);
    try {
      const result = await requestPasswordReset(email);
      if (!result.success) return showError(result.message);
      onSent(email.trim());
    } catch {
      showError("Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <StepHeading
        title="Forgot your password?"
        text="Enter your email and we’ll send you a one-time code to reset your password."
      />
      <form
        method="post"
        onSubmit={handleSubmit(onSubmit)}
        className="mt-[clamp(1rem,4.5vh,2.5rem)] flex flex-col gap-4"
        noValidate
      >
        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <PillInput
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </FormField>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`${primaryPillClass} mt-[clamp(0.75rem,3.5vh,2rem)]`}
        >
          {isSubmitting ? "Sending…" : "Continue"}
        </button>
      </form>
      <p className="mt-6 text-center text-base text-black">
        Did you remember your password?{" "}
        <Link
          href="/login"
          className="text-primary-500 ml-1 font-medium hover:underline"
        >
          Log in
        </Link>
      </p>
    </>
  );
}

