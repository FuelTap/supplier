"use client";

import { useState, useTransition } from "react";
import { FormField, PasswordInput, outlinePillClass, primaryPillClass } from "@/components/admin/ui/PillInput";
import WorkspaceDialog from "@/components/admin/ui/WorkspaceDialog";
import type { createTransactionPin } from "@/lib/server/manager/wallet";

export default function TransactionPinDialog({
  onClose,
  onComplete,
  setPinAction,
}: {
  onClose: () => void;
  onComplete: () => void;
  setPinAction?: typeof createTransactionPin;
}) {
  const [pin, setPin] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const mismatch = confirmation.length === 4 && pin !== confirmation;
  const leadingZero = !!setPinAction && pin.startsWith("0");
  const valid = pin.length === 4 && pin === confirmation && !leadingZero;

  function submit() {
    if (!valid || isPending) return;
    if (!setPinAction) {
      onComplete();
      return;
    }

    setError("");
    startTransition(async () => {
      try {
        const result = await setPinAction(Number(pin));
        if (!result.success) return setError(result.message);
        setPin("");
        setConfirmation("");
        onComplete();
      } catch {
        setError("We couldn’t set your transaction PIN. Please try again.");
      }
    });
  }

  return (
    <WorkspaceDialog
      open
      onClose={onClose}
      busy={isPending}
      title="Set your transaction PIN"
      description="Create a 4-digit PIN to secure your transactions."
    >
      <form
        className="mt-6 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <FormField label="Preferred PIN" htmlFor="transaction-pin" error={leadingZero ? "Start your PIN with a digit from 1 to 9." : undefined}>
          <PasswordInput
            id="transaction-pin"
            inputMode="numeric"
            autoComplete="off"
            disabled={isPending}
            value={pin}
            onChange={(event) => {
              setPin(event.target.value.replace(/\D/g, "").slice(0, 4));
              setError("");
            }}
            aria-invalid={leadingZero}
            aria-describedby={setPinAction ? undefined : "pin-preview"}
          />
        </FormField>
        <FormField label="Confirm PIN" htmlFor="transaction-pin-confirmation" error={mismatch ? "The PINs do not match." : undefined}>
          <PasswordInput
            id="transaction-pin-confirmation"
            inputMode="numeric"
            autoComplete="off"
            disabled={isPending}
            value={confirmation}
            onChange={(event) => {
              setConfirmation(event.target.value.replace(/\D/g, "").slice(0, 4));
              setError("");
            }}
            aria-invalid={mismatch}
          />
        </FormField>
        {!setPinAction && <p id="pin-preview" className="text-grey-800 text-xs">Use a sample PIN for this preview.</p>}
        {error && <p role="alert" className="text-error text-sm">{error}</p>}
        <div className="mt-12 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={onClose} className={outlinePillClass} disabled={isPending}>Cancel</button>
          <button type="submit" className={primaryPillClass} disabled={!valid || isPending}>
            {isPending ? "Saving…" : "Set PIN"}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}
