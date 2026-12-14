import SuccessCard from "@/components/admin/ui/SuccessCard";

export default function PasswordResetSuccess() {
  return (
    <SuccessCard title="Password updated." primary={{ label: "Okay", href: "/login" }}>
      Your password has been set successfully.
    </SuccessCard>
  );
}
