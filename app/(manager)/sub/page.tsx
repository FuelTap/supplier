import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/admin/ui/SupplierSkeletons";
import ManagerDashboard from "@/components/substation/ManagerDashboard";
import { getStationPerformance } from "@/lib/server/manager/performance";

export const metadata: Metadata = { title: "Dashboard | FuelTap" };

export default function ManagerDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  return <ManagerDashboard result={await getStationPerformance()} />;
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading station dashboard">
      <Skeleton className="h-12 w-52" />
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="mt-5 h-64 rounded-xl" />
    </div>
  );
}
