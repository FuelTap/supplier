"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import PageHeading from "@/components/admin/ui/PageHeading";
import SuccessCard from "@/components/admin/ui/SuccessCard";
import ProductEditor from "@/components/substation/inventory/ProductEditor";
import ManagerSetupChecklist from "./ManagerSetupChecklist";
import PayoutAccountDialog from "./PayoutAccountDialog";
import TransactionPinDialog from "./TransactionPinDialog";
import { setupPreviewHref, type SetupPreviewProgress } from "./setupPreview";

type SetupAction = "product" | "payout" | "pin";

const confirmations = {
  product: {
    title: "You’re all set",
    description: "Product setup preview complete. Inventory is unchanged.",
    label: "Go to Dashboard",
    href: setupPreviewHref(3),
  },
  payout: {
    title: "Account linked successfully",
    description: "Payout setup preview complete. No bank account was linked.",
    label: "Okay",
    href: setupPreviewHref(4),
  },
  pin: {
    title: "Setup complete",
    description: "Transaction PIN preview complete. The PIN was discarded.",
    label: "Okay",
    href: setupPreviewHref(5),
  },
} as const;

export default function ManagerSetupPreview({
  progress,
  stationName,
}: {
  progress: SetupPreviewProgress;
  stationName: string;
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<SetupAction | null>(null);
  const [confirmation, setConfirmation] = useState<SetupAction | null>(null);

  function closeDialog() {
    setDialog(null);
  }

  function confirm(action: SetupAction) {
    closeDialog();
    setConfirmation(action);
  }

  if (confirmation) {
    const { title, description, label, href } = confirmations[confirmation];

    return (
      <SuccessCard title={title} primary={{ label, onClick: () => router.replace(href) }}>
        {description}
      </SuccessCard>
    );
  }

  return (
    <>
      <PageHeading title="Dashboard" subtitle={stationName} subtitleTone="yellow" />
      <ManagerSetupChecklist
        stationName={stationName}
        completed={{
          compliance: progress >= 2,
          product: progress >= 3,
          payout: progress >= 4,
          pin: progress >= 5,
        }}
        actions={{
          compliance: { label: "Complete KYB", href: "/sub/compliance?preview=1" },
          product: { label: "Add Product", onClick: () => setDialog("product") },
          payout: { label: "Link Bank", onClick: () => setDialog("payout") },
          pin: { label: "Set PIN", onClick: () => setDialog("pin") },
        }}
      />
      <p className="text-grey-800 mt-4 flex items-center gap-2 text-sm">
        {progress === 5 && <Check size={16} className="text-green-500" aria-hidden="true" />}
        Setup preview. Changes stay in this walkthrough.
      </p>
      {dialog === "product" && (
        <ProductEditor
          open
          product={null}
          usedFuels={new Set()}
          onClose={closeDialog}
          onSave={async () => {
            confirm("product");
            return { success: true };
          }}
        />
      )}
      {dialog === "payout" && (
        <PayoutAccountDialog onClose={closeDialog} onComplete={() => confirm("payout")} />
      )}
      {dialog === "pin" && (
        <TransactionPinDialog onClose={closeDialog} onComplete={() => confirm("pin")} />
      )}
    </>
  );
}
