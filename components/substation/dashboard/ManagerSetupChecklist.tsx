import { BriefcaseBusiness, LockKeyhole, Mail, ShieldUser } from "lucide-react";
import SetupChecklist, { type SetupChecklistStep } from "@/components/admin/ui/SetupChecklist";

type SetupAction = NonNullable<SetupChecklistStep["action"]>;
type Step = "compliance" | "product" | "payout" | "pin";

export default function ManagerSetupChecklist({
  stationName,
  completed,
  actions,
}: {
  stationName: string;
  completed: Record<Step, boolean>;
  actions: Partial<Record<Step, SetupAction>>;
}) {
  const steps: SetupChecklistStep[] = [
    {
      key: "account",
      title: "Create Account",
      text: "Your account has been created",
      done: true,
      icon: <Mail />,
    },
    {
      key: "compliance",
      title: "Verify Your Business Identity (KYB)",
      text: <>Verify regulatory documents for <strong className="font-medium text-black">{stationName}</strong></>,
      done: completed.compliance,
      icon: <BriefcaseBusiness />,
      action: actions.compliance ?? { label: "Complete KYB", disabled: true },
    },
    {
      key: "product",
      title: "Add Product",
      text: "Add a fuel type and set the price customers will see when they want to order.",
      done: completed.product,
      icon: <ShieldUser />,
      action: actions.product ?? { label: "Add Product", disabled: true },
    },
    {
      key: "payout",
      title: "Link Station’s bank account",
      text: "Please connect the station’s bank account where you would like to receive earnings from fuel delivery.",
      done: completed.payout,
      icon: <ShieldUser />,
      action: actions.payout ?? { label: "Link Bank", disabled: true },
    },
    {
      key: "pin",
      title: "Set your transaction PIN",
      text: "Create a 4-digit PIN to secure your transactions.",
      done: completed.pin,
      icon: <LockKeyhole />,
      action: actions.pin ?? { label: "Set PIN", disabled: true },
    },
  ];

  return (
    <SetupChecklist
      steps={steps}
      description="Finish these steps to activate your supplier account"
      strikeCompleted="first"
    />
  );
}
