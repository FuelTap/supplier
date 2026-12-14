"use client";

import { useState, useTransition, type FormEvent } from "react";
import { FormField, PasswordInput, PillInput, primaryPillClass } from "@/components/admin/ui/PillInput";
import { registerSupplier } from "@/lib/server/admin/registration";
import { supplierRegistrationSchema } from "@/lib/validators/authSchema";

export default function SupplierRegistrationForm({ onCodeSent }: { onCodeSent: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const parsed = supplierRegistrationSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setError("");
    startTransition(async () => {
      try {
        const result = await registerSupplier(parsed.data);
        if (result.success) onCodeSent(parsed.data.email);
        else setError(result.message);
      } catch {
        setError("Couldn’t start registration. Please try again.");
      }
    });
  }

  return (
    <form method="post" className="mt-5 flex flex-col gap-4" onSubmit={submit}>
      <fieldset disabled={pending} className="flex min-w-0 flex-col gap-4">
        <FormField label="Full Name" htmlFor="registration-name">
          <PillInput id="registration-name" name="fullName" autoComplete="name" required />
        </FormField>
        <FormField label="Email" htmlFor="registration-email">
          <PillInput id="registration-email" name="email" type="email" autoComplete="email" required
            value={email} onChange={(event) => setEmail(event.target.value)} />
        </FormField>
        <FormField label="Phone Number" htmlFor="registration-phone">
          <PillInput id="registration-phone" name="phoneNumber" type="tel" autoComplete="tel" required />
        </FormField>
        <FormField label="Password" htmlFor="registration-password">
          <PasswordInput id="registration-password" name="password" autoComplete="new-password" required />
        </FormField>
        <FormField label="Confirm Password" htmlFor="registration-confirm-password">
          <PasswordInput id="registration-confirm-password" name="confirmPassword" autoComplete="new-password" required />
        </FormField>
        <label className="flex items-start gap-3 text-sm">
          <input className="accent-primary-500 mt-0.5 size-4 shrink-0" type="checkbox" required
          />
          <span>I agree to FuelTap’s Terms of Service and Privacy Policy.</span>
        </label>
        {error && <p className="text-error text-sm" role="alert">{error}</p>}
        <button type="submit" className={primaryPillClass}>
          {pending ? "Sending code…" : "Create Account"}
        </button>
      </fieldset>
    </form>
  );
}
