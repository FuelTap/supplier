"use client";

import { useState, useTransition, type FormEvent } from "react";
import { FormField, PasswordInput, primaryPillClass } from "@/components/admin/ui/PillInput";
import SuccessCard from "@/components/admin/ui/SuccessCard";
import { acceptManagerInvitation } from "@/lib/server/admin/registration";
import { passwordSchema } from "@/lib/validators/authSchema";
import StepHeading from "./AuthStepHeading";
import BackToLogin from "./BackToLogin";

export default function ManagerInvitationForm({ token }: { token: string }) {
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const parsed = passwordSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setError("");
    startTransition(async () => {
      try {
        const result = await acceptManagerInvitation({ token, ...parsed.data });
        if (result.success) setAccepted(true);
        else setError(result.message);
      } catch {
        setError("Couldn’t accept the invitation. Please try again.");
      }
    });
  }

  if (accepted) {
    return <SuccessCard title="All set!" primary={{ label: "Log In", href: "/login?accountType=manager" }}>
      Your station manager account is ready. Sign in to get started.
    </SuccessCard>;
  }

  return (
    <>
      <StepHeading title="Welcome to FuelTap" text="You’re invited to join as a station manager. Set your password to accept the invitation. The link is valid for 24 hours." />
      <form method="post" onSubmit={submit} className="mt-8 space-y-4">
        <fieldset disabled={pending} className="flex min-w-0 flex-col gap-4">
          <FormField label="Password" htmlFor="invite-password">
            <PasswordInput id="invite-password" name="password" required autoComplete="new-password" />
          </FormField>
          <FormField label="Confirm Password" htmlFor="invite-confirm-password">
            <PasswordInput id="invite-confirm-password" name="confirmPassword" required autoComplete="new-password" />
          </FormField>
          <label className="flex items-start gap-3 text-sm">
            <input className="accent-primary-500 mt-0.5 size-4 shrink-0" type="checkbox" required />
            <span>I agree to FuelTap’s Terms of Service and Privacy Policy.</span>
          </label>
          {error && <p role="alert" className="text-error text-sm">{error}</p>}
          <button type="submit" className={primaryPillClass}>{pending ? "Setting up…" : "Create Account"}</button>
        </fieldset>
      </form>
      <BackToLogin />
    </>
  );
}
