"use client";

import { useState } from "react";
import { adminToast } from "@/components/admin/ui/AdminToaster";
import PageHeading from "@/components/admin/ui/PageHeading";
import type { getManagerSetupStatus } from "@/lib/server/manager/setup";
import type { createTransactionPin, savePayoutAccount, verifyPayoutAccount } from "@/lib/server/manager/wallet";
import ManagerSetupChecklist from "./ManagerSetupChecklist";
import PayoutAccountDialog from "./PayoutAccountDialog";
import TransactionPinDialog from "./TransactionPinDialog";

export default function ManagerSetupDashboard({
  stationName,
  setup,
  banks,
  verifyBankAction,
  saveBankAction,
  setPinAction,
}: {
  stationName: string;
  setup: NonNullable<ReturnType<typeof getManagerSetupStatus>>;
  banks: string[];
  verifyBankAction: typeof verifyPayoutAccount;
  saveBankAction: typeof savePayoutAccount;
  setPinAction: typeof createTransactionPin;
}) {
  const [dialog, setDialog] = useState<"payout" | "pin" | null>(null);
  const [pinSet, setPinSet] = useState(false);

  function closeDialog() {
    setDialog(null);
  }

  function finishPinSetup() {
    setPinSet(true);
    closeDialog();
    adminToast.add({ description: "Transaction PIN set.", type: "success" });
  }

  return (
    <>
      <PageHeading title="Dashboard" subtitle={stationName} subtitleTone="yellow" />
      <ManagerSetupChecklist
        stationName={stationName}
        completed={{
          compliance: setup.kybSubmitted,
          product: setup.productAdded,
          payout: setup.bankLinked,
          pin: pinSet,
        }}
        actions={{
          compliance: { label: "Complete KYB", href: "/sub/compliance" },
          product: { label: "Add Product", href: "/sub/inventory?add=true" },
          payout: { label: "Link Bank", onClick: () => setDialog("payout") },
          pin: { label: "Set PIN", onClick: () => setDialog("pin") },
        }}
      />
      {dialog === "payout" && (
        <PayoutAccountDialog
          onClose={closeDialog}
          live={{ banks, verifyAction: verifyBankAction, saveAction: saveBankAction }}
        />
      )}
      {dialog === "pin" && (
        <TransactionPinDialog
          onClose={closeDialog}
          onComplete={finishPinSetup}
          setPinAction={setPinAction}
        />
      )}
    </>
  );
}
