import LoadError from "@/components/admin/ui/LoadError";
import {
  getStationCompliance,
  saveStationLicenseDetails,
  submitStationComplianceDocuments,
} from "@/lib/server/manager/compliance";
import { getAssignedStationId, missingStation } from "@/lib/server/manager/station";
import StationCompliance from "./StationCompliance";

export default async function StationComplianceContent({
  searchParams,
}: Pick<PageProps<"/sub/compliance">, "searchParams">) {
  const { preview } = await searchParams;
  if (preview === "1") {
    if (await getAssignedStationId()) return <StationCompliance />;
    return <LoadError title="Station unavailable" message={missingStation.message} backHref="/sub" />;
  }

  const result = await getStationCompliance();
  if (!result.success) {
    return <LoadError title="We couldn’t load station compliance" message={result.message} backHref="/sub" />;
  }

  return (
    <StationCompliance
      live={{
        record: result.data,
        saveDetailsAction: saveStationLicenseDetails,
        submitDocumentsAction: submitStationComplianceDocuments,
      }}
    />
  );
}
