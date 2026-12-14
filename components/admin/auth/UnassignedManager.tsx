import { Hourglass } from "lucide-react";
import SuccessCard from "@/components/admin/ui/SuccessCard";

export default function UnassignedManager() {
  return (
    <SuccessCard
      title="Your account isn’t active yet"
      icon={<Hourglass className="size-12 text-secondary-600" aria-hidden="true" />}
      primary={{ label: "Back to Log In", href: "/login?accountType=manager" }}
    >
      Your account is ready, but you haven’t been assigned to a station. Contact your supplier administrator to request a station assignment.
    </SuccessCard>
  );
}
