import LoadError from "@/components/admin/ui/LoadError";
import PageHeading from "@/components/admin/ui/PageHeading";
import type { QueryResult } from "@/lib/server/admin/types";
import type { StationPerformance } from "@/lib/server/manager/performance";
import AddProductLink from "./inventory/AddProductLink";
import RecentSection from "./RecentSection";
import StatSection from "./StatSection";

export default function ManagerDashboard({ result }: { result: QueryResult<StationPerformance> }) {
  return (
    <>
      <PageHeading
        title="Dashboard"
        subtitle={result.success ? result.data.station.name : null}
        subtitleTone="yellow"
      >
        <AddProductLink />
      </PageHeading>
      {result.success ? (
        <>
          {result.data.station.address && (
            <p className="text-grey-800 mt-1 text-sm">{result.data.station.address}</p>
          )}
          <div className="mt-5 space-y-5">
            <StatSection summary={result.data.summary} />
            <RecentSection orders={result.data.recentOrders} />
          </div>
        </>
      ) : (
        <LoadError title="We couldn’t load the station dashboard" message={result.message} />
      )}
    </>
  );
}
