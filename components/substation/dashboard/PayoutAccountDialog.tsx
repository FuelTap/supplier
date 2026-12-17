"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FormField, PillInput, outlinePillClass, primaryPillClass } from "@/components/admin/ui/PillInput";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import WorkspaceDialog from "@/components/admin/ui/WorkspaceDialog";
import type { savePayoutAccount, verifyPayoutAccount } from "@/lib/server/manager/wallet";

const previewBank = "OPay";
const previewAccount = "8123456790";

export default function PayoutAccountDialog({
  onClose,
  onComplete,
  live,
}: {
  onClose: () => void;
  onComplete?: () => void;
  live?: { banks: string[]; verifyAction: typeof verifyPayoutAccount; saveAction: typeof savePayoutAccount };
}) {
  const router = useRouter();
  const [linked, setLinked] = useState(false);
  const [bank, setBank] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [verification, setVerification] = useState<{ accountName: string } | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const isSampleAccount = !live && bank === previewBank && accountNumber === previewAccount;
  const verified = verification !== null || isSampleAccount;
  const canSubmit = live ? Boolean(bank && /^\d{10,11}$/.test(accountNumber) ) : isSampleAccount;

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
        if (verification?.accountName) {
          const result = await live.saveAction({ bankName: bank, accountNumber, accountName: verification.accountName });
          if (result.success) setLinked(true);
          else setError(result.message);
          return;
        }
        const result = await live.verifyAction({ bankName: bank, accountNumber });
        if (result.success) setVerification(result.data);
        else setError(result.message);
      } catch {
        setError(verification ? "We couldn’t link the bank account. Please try again." : "We couldn’t verify the bank account. Please try again.");
      }
    });
  }

  if (linked) {
    function finish() {
      onClose();
      router.refresh();
    }

    return (
      <WorkspaceDialog open onClose={finish} title="Bank account linked"
        description="Your payout account was saved successfully.">
        <Check className="text-green-500 mx-auto mt-6 size-10" aria-hidden="true" />
        <button type="button" className={`${primaryPillClass} mt-6`} onClick={finish}>Done</button>
      </WorkspaceDialog>
    );
  }

  return (
    <WorkspaceDialog
      open
      onClose={onClose}
      busy={isPending}
      title="Link station’s bank account"
      description={live
        ? "Verify your bank details, then link the account for station payouts."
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
          <Combobox items={live?.banks ?? [previewBank]} value={bank || null} disabled={isPending}
            onValueChange={(value) => {
              setBank(value ?? "");
              resetVerification();
            }}
          >
            <ComboboxInput id="payout-bank" autoComplete="off" placeholder="Search for a bank"
              disabled={isPending} showClear className="h-12.5 w-full rounded-full bg-white px-3" />
            <ComboboxContent positionerClassName="z-[1501]">
              <ComboboxEmpty>No banks found.</ComboboxEmpty>
              <ComboboxList>
                {(name: string) => <ComboboxItem key={name} value={name}>{name}</ComboboxItem>}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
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
          <FormField label="Account Name" htmlFor="payout-account-name">
            <PillInput id="payout-account-name" value={verification?.accountName ?? "Jola Adeyemi (sample)"}
              readOnly className="bg-gray-100!" />
          </FormField>
        )}
        {error && <p role="alert" className="text-error text-sm">{error}</p>}
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={onClose} className={outlinePillClass} disabled={isPending}>
            Cancel
          </button>
          <button type="submit" className={primaryPillClass} disabled={!canSubmit || isPending}>
            {isPending ? (verification ? "Linking…" : "Verifying…") : live && !verification ? "Verify Bank Account" : "Link Bank Account"}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}
