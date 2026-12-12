"use client";

import { Check } from "lucide-react";
import { useState, useTransition } from "react";
import { FormField, PillInput, outlinePillClass, primaryPillClass } from "@/components/admin/ui/PillInput";
import PillSelect from "@/components/admin/ui/PillSelect";
import WorkspaceDialog from "@/components/admin/ui/WorkspaceDialog";
import type { verifyPayoutAccount } from "@/lib/server/manager/wallet";

const previewBank = "OPay";
const previewAccount = "8123456790";

export default function PayoutAccountDialog({
  onClose,
  onComplete,
  live,
}: {
  onClose: () => void;
  onComplete?: () => void;
  live?: { banks: string[]; verifyAction: typeof verifyPayoutAccount };
}) {
  const [bank, setBank] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [verification, setVerification] = useState<{ accountName: string | null } | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const isSampleAccount = !live && bank === previewBank && accountNumber === previewAccount;
  const verified = verification !== null || isSampleAccount;
  const canSubmit = live ? Boolean(bank && /^\d{10,11}$/.test(accountNumber) && !verification) : isSampleAccount;

  function resetVerification() {
    setError("");
    setVerification(null);
  }

  function submit() {
    if (!canSubmit || isPending) return;
    if (!live) {
      onComplete?.();
      return;
    }

    setError("");
    startTransition(async () => {
      try {
        const result = await live.verifyAction({ bankName: bank, accountNumber });
        if (result.success) setVerification(result.data);
        else setError(result.message);
      } catch {
        setError("We couldn’t verify the bank account. Please try again.");
      }
    });
  }

  return (
    <WorkspaceDialog
      open
      onClose={onClose}
      busy={isPending}
      title={live ? "Verify station’s bank account" : "Link station’s bank account"}
      description={live
        ? "Check the account details you want to use for station payouts."
        : "Please connect the station’s bank account where you would like to receive earnings from fuel delivery."}
    >
      <form
        className="mt-5 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <FormField label="Bank Name" htmlFor="payout-bank">
          <PillSelect
            id="payout-bank"
            options={live?.banks ?? [previewBank]}
            value={bank}
            onChange={(value) => {
              setBank(value);
              resetVerification();
            }}
            placeholder="Select a bank"
            positionerClassName="z-[1501]"
            disabled={isPending}
          />
        </FormField>
        <FormField label="Account Number" htmlFor="payout-number">
          <PillInput
            id="payout-number"
            inputMode="numeric"
            autoComplete="off"
            value={accountNumber}
            disabled={isPending}
            onChange={(event) => {
              setAccountNumber(event.target.value.replace(/\D/g, "").slice(0, live ? 11 : 10));
              resetVerification();
            }}
            aria-describedby={live ? undefined : "payout-preview"}
          />
        </FormField>
        {!live && (
          <p id="payout-preview" className="text-grey-800 text-xs">
            Use the sample OPay account {previewAccount} for this preview.
          </p>
        )}
        {verified && (
          <div role="status" className="flex items-center justify-between gap-3 rounded-2xl bg-gray-100 p-4 text-sm font-medium">
            {isSampleAccount ? (
              <span>Jola Adeyemi <span className="text-grey-800 font-normal">(sample)</span></span>
            ) : (
              <div className="min-w-0 wrap-break-word">
                <p>{verification?.accountName ?? "Bank account verified"}</p>
                <p className="text-grey-800 mt-1 text-xs font-normal">Payout account linking is still pending.</p>
              </div>
            )}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-500 text-white">
              <Check size={18} aria-hidden="true" />
            </span>
          </div>
        )}
        {error && <p role="alert" className="text-error text-sm">{error}</p>}
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={onClose} className={outlinePillClass} disabled={isPending}>
            {verification ? "Done" : "Cancel"}
          </button>
          <button type="submit" className={primaryPillClass} disabled={!canSubmit || isPending}>
            {isPending ? "Verifying…" : live ? "Verify Bank Account" : "Link Bank Account"}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}
