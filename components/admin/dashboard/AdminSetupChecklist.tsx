import { BriefcaseBusiness, Building2, Mail, ShieldUser } from "lucide-react";
import SetupChecklist, { type SetupChecklistStep } from "@/components/admin/ui/SetupChecklist";
import type { SetupStatus } from "@/lib/server/admin/types";

// Steps unlock in order: each action is disabled until the step before it is done.
export default function AdminSetupChecklist({ setup }: { setup: SetupStatus }) {
  const steps: SetupChecklistStep[] = [
    {
      key: "account",
      title: "Create Account",
      text: "Your account has been created",
      done: true,
      icon: <Mail />,
    },
    {
      key: "kyb",
      title: "Verify Your Business Identity (KYB)",
      text: "Enter your registration and tax details to verify your business.",
      done: setup.kybSubmitted,
      icon: <BriefcaseBusiness />,
      action: { label: "Complete KYB", href: "/kyb" },
    },
    {
      key: "manager",
      title: "Invite Your First Manager",
      text: "Fill in your manager's details and send them an invitation.",
      done: setup.hasManager,
      icon: <ShieldUser />,
      action: { label: "Create Invite", href: "/managers/invite" },
    },
    {
      key: "station",
      title: "Create First Station",
      text: "Set up a station and appoint a manager to oversee its operations.",
      done: setup.hasStation,
      icon: <Building2 />,
      action: { label: "Create First Station", href: "/stations/new" },
    },
  ];

  return (
    <SetupChecklist
      steps={steps}
      description="Finish these steps to activate your supplier account"
    />
  );
}
