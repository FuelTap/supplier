import UnassignedManager from "@/components/admin/auth/UnassignedManager";
import { requireAccess } from "@/lib/server/access";
import { getStationCompliance } from "@/lib/server/manager/compliance";
import { getStationPerformance } from "@/lib/server/manager/performance";
import { getManagerSetupStatus, isStationComplianceSubmitted } from "@/lib/server/manager/setup";
import { missingStation } from "@/lib/server/manager/station";
import { createTransactionPin, payoutBankNames, savePayoutAccount, verifyPayoutAccount } from "@/lib/server/manager/wallet";
import ManagerDashboard from "../ManagerDashboard";
import ManagerSetupDashboard from "./ManagerSetupDashboard";
import ManagerSetupPreview from "./ManagerSetupPreview";
import { getSetupPreviewProgress } from "./setupPreview";

export default async function ManagerDashboardContent({
  searchParams,
}: Pick<PageProps<"/sub">, "searchParams">) {
  const { setupPreview } = await searchParams;
  const progress = getSetupPreviewProgress(setupPreview);
  const user = await requireAccess("manager");

  if (!user.id.trim()) {
    return <UnassignedManager />;
  }

  const setup = getManagerSetupStatus(user);
  const [result, compliance] = await Promise.all([
    getStationPerformance(),
    !progress && setup && !setup.kybSubmitted ? getStationCompliance() : null,
  ]);
  const stationName = result.success ? result.data.station.name : "Your station";

  if (progress) {
    return (
      <ManagerSetupPreview
        key={progress}
        progress={progress}
        stationName={stationName}
      />
    );
  }

  if (!result.success) {
    const assignment = compliance ?? await getStationCompliance();
    if (assignment === missingStation) return <UnassignedManager />;
  }

  if (setup) {
    const kybSubmitted = setup.kybSubmitted ||
      (compliance?.success === true && isStationComplianceSubmitted(compliance.data?.status));
    if (!kybSubmitted || !setup.productAdded || !setup.bankLinked || setup.walletExists === false) {
      return (
        <ManagerSetupDashboard
          key={user.id}
          stationName={stationName}
          setup={{ ...setup, kybSubmitted }}
          banks={setup.bankLinked ? [] : payoutBankNames}
          verifyBankAction={verifyPayoutAccount}
          saveBankAction={savePayoutAccount}
          setPinAction={createTransactionPin}
        />
      );
    }
  }

  return <ManagerDashboard result={result} />;
}
